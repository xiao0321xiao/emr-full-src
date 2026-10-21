import {
  CalendarCheck,
  Users,
  UserX,
  Building,
  TrendingUp,
  AlertTriangle,
  ChevronRight,
  Clock,
} from 'lucide-react';

const stats = [
  { label: '今日预约数', value: '286', unit: '人次', icon: CalendarCheck, color: 'bg-blue-500', change: '+8.5%' },
  { label: '预约率', value: '76.3', unit: '%', icon: TrendingUp, color: 'bg-emerald-500', change: '+2.1%' },
  { label: '爽约数', value: '12', unit: '人', icon: UserX, color: 'bg-red-500', change: '4.2%' },
  { label: '放号科室数', value: '28', unit: '个', icon: Building, color: 'bg-purple-500', change: '全部开放' },
];

const deptRanking = [
  { name: '内科', count: 68 },
  { name: '外科', count: 52 },
  { name: '儿科', count: 48 },
  { name: '妇产科', count: 42 },
  { name: '骨科', count: 38 },
  { name: '眼科', count: 35 },
  { name: '口腔科', count: 32 },
  { name: '皮肤科', count: 28 },
  { name: '耳鼻喉', count: 25 },
  { name: '中医科', count: 22 },
];
const maxDept = Math.max(...deptRanking.map((d) => d.count));

const channels = [
  { name: '微信公众号', value: 38, color: 'bg-green-500' },
  { name: 'APP', value: 25, color: 'bg-blue-500' },
  { name: '小程序', value: 18, color: 'bg-purple-500' },
  { name: '自助机', value: 12, color: 'bg-amber-500' },
  { name: '电话', value: 5, color: 'bg-pink-500' },
  { name: '现场', value: 2, color: 'bg-slate-400' },
];

const deptAvailability = [
  { dept: '内科', expert: 8, expertTotal: 20, normal: 45, normalTotal: 60 },
  { dept: '外科', expert: 5, expertTotal: 15, normal: 38, normalTotal: 50 },
  { dept: '儿科', expert: 3, expertTotal: 12, normal: 42, normalTotal: 50 },
  { dept: '妇产科', expert: 6, expertTotal: 16, normal: 30, normalTotal: 40 },
  { dept: '骨科', expert: 4, expertTotal: 10, normal: 28, normalTotal: 35 },
  { dept: '眼科', expert: 7, expertTotal: 14, normal: 24, normalTotal: 30 },
];

const noShows = [
  { name: '张**', count: 5, lastTime: '2026-01-14 09:30' },
  { name: '李**', count: 4, lastTime: '2026-01-13 14:00' },
  { name: '王**', count: 3, lastTime: '2026-01-12 10:15' },
  { name: '赵**', count: 3, lastTime: '2026-01-11 15:30' },
  { name: '钱**', count: 2, lastTime: '2026-01-10 08:45' },
];

export default function AppointmentDashboardPage() {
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
                  <p className="text-xs text-emerald-600 mt-1">{stat.change}</p>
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
            <button className="text-xs text-blue-600 flex items-center">
              详情 <ChevronRight size={12} />
            </button>
          </div>
          <div className="space-y-2">
            {deptRanking.map((dept, i) => (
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
                    style={{ width: `${(dept.count / maxDept) * 100}%` }}
                  >
                    <span className="text-[10px] text-white font-medium">{dept.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 预约渠道分布 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-700">预约渠道分布</h3>
            <span className="text-xs text-slate-400">今日</span>
          </div>
          <div className="flex items-center gap-4">
            {/* 饼图模拟 */}
            <div className="relative w-36 h-36 flex-shrink-0">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                {(() => {
                  let offset = 0;
                  const total = channels.reduce((sum, c) => sum + c.value, 0);
                  const radius = 40;
                  const circumference = 2 * Math.PI * radius;
                  return channels.map((c) => {
                    const dash = (c.value / total) * circumference;
                    const el = (
                      <circle
                        key={c.name}
                        cx="50"
                        cy="50"
                        r={radius}
                        fill="transparent"
                        strokeWidth="20"
                        stroke={
                          c.color === 'bg-green-500' ? '#22c55e' :
                          c.color === 'bg-blue-500' ? '#3b82f6' :
                          c.color === 'bg-purple-500' ? '#a855f7' :
                          c.color === 'bg-amber-500' ? '#f59e0b' :
                          c.color === 'bg-pink-500' ? '#ec4899' : '#94a3b8'
                        }
                        strokeDasharray={`${dash} ${circumference - dash}`}
                        strokeDashoffset={-offset}
                      />
                    );
                    offset += dash;
                    return el;
                  });
                })()}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-lg font-bold text-slate-700">286</span>
                <span className="text-xs text-slate-400">总预约</span>
              </div>
            </div>
            <div className="flex-1 space-y-1.5">
              {channels.map((c) => (
                <div key={c.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2.5 h-2.5 rounded-sm ${c.color}`} />
                    <span className="text-slate-600">{c.name}</span>
                  </div>
                  <span className="text-slate-500 font-medium">{c.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 爽约名单 */}
        <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
              <AlertTriangle size={16} className="text-red-500" />
              爽约名单
            </h3>
            <button className="text-xs text-blue-600 hover:underline">
              更多
            </button>
          </div>
          <div className="space-y-2">
            {noShows.map((p, i) => (
              <div key={i} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="w-7 h-7 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-bold">
                    {p.name.charAt(0)}
                  </span>
                  <div>
                    <p className="text-sm text-slate-700">{p.name}</p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-1">
                      <Clock size={10} />
                      {p.lastTime}
                    </p>
                  </div>
                </div>
                <span className="text-xs font-bold text-red-600 bg-red-100 px-2 py-0.5 rounded-full">
                  爽约{p.count}次
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 号源实时监控 */}
      <div className="bg-white rounded-lg p-4 shadow-sm border border-slate-100">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-sm font-semibold text-slate-700 flex items-center gap-2">
            <Users size={16} className="text-blue-600" />
            号源实时监控
          </h3>
          <span className="text-xs text-slate-400">今日剩余号源</span>
        </div>
        <div className="grid grid-cols-3 gap-3">
          {deptAvailability.map((dept) => (
            <div key={dept.dept} className="p-3 bg-slate-50 rounded-lg">
              <p className="text-sm font-medium text-slate-700 mb-2">{dept.dept}</p>
              <div className="space-y-2">
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-purple-600">专家号</span>
                    <span className="text-slate-500">{dept.expert}/{dept.expertTotal}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded-full"
                      style={{ width: `${(dept.expert / dept.expertTotal) * 100}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-blue-600">普通号</span>
                    <span className="text-slate-500">{dept.normal}/{dept.normalTotal}</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 rounded-full"
                      style={{ width: `${(dept.normal / dept.normalTotal) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
