import { useNavigate } from 'react-router-dom';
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
import { toast } from 'sonner';

// OA 快捷入口配置
const quickEntries = [
  { icon: FileText, label: '公文流转', color: 'bg-blue-500', path: '/hospital/oa/document' },
  { icon: CheckSquare, label: '审批中心', color: 'bg-emerald-500', path: '/hospital/oa/approval' },
  { icon: Bell, label: '通知公告', color: 'bg-amber-500', path: '/hospital/oa/notice' },
  { icon: CalendarClock, label: '考勤打卡', color: 'bg-purple-500', path: '/hospital/oa/attendance' },
  { icon: Users, label: '通讯录', color: 'bg-pink-500', path: '/hospital/oa/contacts' },
  { icon: CalendarDays, label: '日程安排', color: 'bg-cyan-500', path: '' },
  { icon: Building, label: '会议室预订', color: 'bg-orange-500', path: '' },
  { icon: Car, label: '用车申请', color: 'bg-teal-500', path: '' },
];

export default function OaDashboardPage() {
  const navigate = useNavigate();
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
  const weekDay = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][today.getDay()];

  // 初始统计全部为 0
  const stats = [
    { label: '公文数', count: 0, icon: FileText, color: 'bg-blue-500' },
    { label: '待审批', count: 0, icon: CheckSquare, color: 'bg-amber-500' },
    { label: '公告数', count: 0, icon: Bell, color: 'bg-red-500' },
  ];

  // 待办事项：初始空数组
  const todoItems: { id: number; title: string; type: string; initiator: string; time: string; urgent: boolean }[] = [];

  // 公告通知：初始空数组
  const notices: { id: number; title: string; dept: string; time: string; top: boolean }[] = [];

  const handleQuickEntryClick = (path: string, label: string) => {
    if (path) {
      navigate(path);
    } else {
      toast.info(`${label}功能开发中`);
    }
  };

  return (
    <div className="space-y-4">
      {/* 欢迎区 */}
      <Card className="bg-gradient-to-r from-blue-600 to-blue-500 text-white overflow-hidden">
        <CardContent className="p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold">早上好！</h2>
              <p className="text-blue-100 text-sm mt-1">今天是 {dateStr} {weekDay}，祝您工作顺利</p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold">
                {String(today.getHours()).padStart(2, '0')}:{String(today.getMinutes()).padStart(2, '0')}
              </p>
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
                      onClick={() => handleQuickEntryClick(entry.path, entry.label)}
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
              <button
                className="text-xs text-blue-600 flex items-center"
                onClick={() => navigate('/hospital/oa/approval')}
              >
                查看全部 <ChevronRight size={12} />
              </button>
            </CardHeader>
            <CardContent className="p-0">
              {todoItems.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  暂无待办事项
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {todoItems.map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center"
                      onClick={() => toast.info(`查看：${item.title}`)}
                    >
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
              )}
            </CardContent>
          </Card>
        </div>

        {/* 右列 - 通知公告 */}
        <Card>
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">最新公告</CardTitle>
            <button
              className="text-xs text-blue-600 flex items-center"
              onClick={() => navigate('/hospital/oa/notice')}
            >
              更多 <ChevronRight size={12} />
            </button>
          </CardHeader>
          <CardContent className="p-0">
            {notices.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                暂无公告通知
              </div>
            ) : (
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
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
