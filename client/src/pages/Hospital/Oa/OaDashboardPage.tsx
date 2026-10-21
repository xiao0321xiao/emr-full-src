import {
  FileText,
  CheckSquare,
  Bell,
  CalendarClock,
  Users,
  CalendarDays,
  Building,
  Car,
  ChevronRight,
  Pin,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';

const quickEntries = [
  { icon: FileText, label: '公文流转', color: 'bg-blue-500' },
  { icon: CheckSquare, label: '审批中心', color: 'bg-emerald-500' },
  { icon: Bell, label: '通知公告', color: 'bg-amber-500' },
  { icon: CalendarClock, label: '考勤打卡', color: 'bg-purple-500' },
  { icon: Users, label: '通讯录', color: 'bg-pink-500' },
  { icon: CalendarDays, label: '日程安排', color: 'bg-cyan-500' },
  { icon: Building, label: '会议室预订', color: 'bg-orange-500' },
  { icon: Car, label: '用车申请', color: 'bg-teal-500' },
];

const todoItems = [
  { id: 1, title: '关于2024年度考核工作的通知', type: '审批', initiator: '人事科', time: '今天 09:30', urgent: true },
  { id: 2, title: '内科病房设备采购申请', type: '采购', initiator: '设备科', time: '今天 08:45', urgent: false },
  { id: 3, title: '李医生请假申请（年假3天）', type: '请假', initiator: '张医生', time: '昨天 16:20', urgent: false },
  { id: 4, title: '10月份办公费用报销', type: '报销', initiator: '财务科', time: '昨天 14:10', urgent: false },
  { id: 5, title: '医院信息化升级项目立项', type: '审批', initiator: '信息科', time: '2天前', urgent: true },
];

const notices = [
  { id: 1, title: '关于做好2024年冬季传染病防控工作的通知', dept: '院感科', time: '今天 08:00', top: true },
  { id: 2, title: '2024年度职工体检安排通知', dept: '工会', time: '昨天 15:30', top: true },
  { id: 3, title: '关于调整门诊作息时间的通知', dept: '门诊办', time: '昨天 10:00', top: false },
  { id: 4, title: '第十届医院学术年会报名通知', dept: '科教科', time: '2天前', top: false },
  { id: 5, title: '国庆节放假安排通知', dept: '院办', time: '3天前', top: false },
];

const stats = [
  { label: '待审批', count: 12, icon: CheckSquare, color: 'bg-amber-500' },
  { label: '待办任务', count: 8, icon: FileText, color: 'bg-blue-500' },
  { label: '未读通知', count: 15, icon: Bell, color: 'bg-red-500' },
];

export default function OaDashboardPage() {
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate}日`;
  const weekDay = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][today.getDay()];

  return (
    <div className="space-y-4">
      {/* 欢迎区 */}
      <Card className="bg-gradient-to-r from-blue-600 to-blue-500 text-white overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">张医生，早上好！</h2>
              <p className="text-blue-100 text-sm mt-1">今天是 {dateStr} {weekDay}，祝您工作顺利</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">9:41</p>
              <p className="text-blue-100 text-sm">晴 22°C</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-3 gap-4">
        {/* 左列 */}
        <div className="col-span-2 space-y-4">
          {/* 待办统计 */}
          <div className="grid grid-cols-3 gap-4">
            {stats.map((s) => {
              const Icon = s.icon;
              return (
                <Card key={s.label} className="overflow-hidden">
                  <CardContent className="p-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-lg ${s.color} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm text-slate-500">{s.label}</p>
                        <p className="text-xl font-bold text-slate-800">{s.count}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* 快捷入口 */}
          <Card>
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium">快捷入口</CardTitle>
            </CardHeader>
            <CardContent className="p-4">
              <div className="grid grid-cols-4 gap-4">
                {quickEntries.map((entry) => {
                  const Icon = entry.icon;
                  return (
                    <button
                      key={entry.label}
                      className="flex flex-col items-center gap-2 p-3 rounded-lg hover:bg-slate-50 transition-colors"
                    >
                      <div className={`w-12 h-12 rounded-xl ${entry.color} flex items-center justify-center`}>
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <span className="text-xs text-slate-600">{entry.label}</span>
                    </button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* 我的待办 */}
          <Card>
            <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
              <CardTitle className="text-base font-medium">我的待办</CardTitle>
              <button className="text-xs text-blue-600 flex items-center">
                查看全部 <ChevronRight size={12} />
              </button>
            </CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-slate-100">
                {todoItems.map((item) => (
                  <div key={item.id} className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-[10px] text-blue-600 border-blue-300">
                          {item.type}
                        </Badge>
                        {item.urgent && (
                          <Badge variant="destructive" className="text-[10px]">紧急</Badge>
                        )}
                        <span className="text-sm text-slate-700">{item.title}</span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1">
                        发起人：{item.initiator} · {item.time}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-400" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 右列 - 通知公告 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">最新公告</CardTitle>
            <button className="text-xs text-blue-600 flex items-center">
              更多 <ChevronRight size={12} />
            </button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y divide-slate-100">
              {notices.map((notice) => (
                <div key={notice.id} className="px-3 py-2.5 hover:bg-slate-50 cursor-pointer">
                  <div className="flex items-start gap-2">
                    {notice.top && <Pin size={12} className="text-red-500 mt-0.5 flex-shrink-0" />}
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm ${notice.top ? 'text-red-600' : 'text-slate-700'} truncate`}>
                        {notice.title}
                      </p>
                      <div className="flex items-center justify-between mt-1 text-xs text-slate-400">
                        <span>{notice.dept}</span>
                        <span>{notice.time}</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
