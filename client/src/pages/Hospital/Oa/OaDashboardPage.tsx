import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  FileSignature,
  CheckSquare,
  Bell,
  CalendarClock,
  Users,
  CalendarDays,
  Building,
  Car,
  ChevronRight,
  Pin,
  Award,
  Mail,
  Stamp,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { loadOaData, type OaDocument, type OaApproval, type OaNotice } from './utils/storage';

const quickEntries = [
  { icon: FileText, label: '公文流转', color: 'bg-blue-500', path: '/hospital/oa/document' },
  { icon: Stamp, label: '公文生成器', color: 'bg-rose-600', path: '/hospital/oa/official-doc' },
  { icon: FileSignature, label: '合同管理', color: 'bg-indigo-500', path: '/hospital/oa/contract' },
  { icon: Award, label: '奖状生成器', color: 'bg-amber-600', path: '/hospital/oa/award' },
  { icon: Mail, label: '职位邀请函', color: 'bg-sky-600', path: '/hospital/oa/invite' },
  { icon: CheckSquare, label: '审批中心', color: 'bg-emerald-500', path: '/hospital/oa/approval' },
  { icon: Bell, label: '通知公告', color: 'bg-amber-500', path: '/hospital/oa/notice' },
  { icon: CalendarClock, label: '考勤打卡', color: 'bg-purple-500', path: '/hospital/oa/attendance' },
  { icon: Users, label: '通讯录', color: 'bg-pink-500', path: '/hospital/oa/contacts' },
  { icon: CalendarDays, label: '日程安排', color: 'bg-cyan-500', path: '/hospital/oa/attendance' },
  { icon: Building, label: '会议室预订', color: 'bg-orange-500', path: '/hospital/oa/approval' },
  { icon: Car, label: '用车申请', color: 'bg-teal-500', path: '/hospital/oa/approval' },
];

export default function OaDashboardPage() {
  const navigate = useNavigate();
  const today = new Date();
  const dateStr = `${today.getFullYear()}年${today.getMonth() + 1}月${today.getDate()}日`;
  const weekDay = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'][today.getDay()];

  const [docCount, setDocCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);
  const [noticeCount, setNoticeCount] = useState(0);
  const [recentNotices, setRecentNotices] = useState<OaNotice[]>([]);
  const [myPending, setMyPending] = useState<OaApproval[]>([]);

  // 获取当前登录用户（从 localStorage）
  const getCurrentUserId = (): string => {
    try {
      const raw = localStorage.getItem('oa_current_user');
      if (raw) {
        const u = JSON.parse(raw) as { id: string; name: string };
        return u.id;
      }
    } catch {
      // ignore
    }
    return '';
  };

  useEffect(() => {
    const docs = loadOaData<OaDocument[]>('documents', []);
    const approvals = loadOaData<OaApproval[]>('approvals', []);
    const notices = loadOaData<OaNotice[]>('notices', []);

    setDocCount(docs.length);
    setNoticeCount(notices.length);

    const currentUserId = getCurrentUserId();
    const pending = approvals.filter(
      (a) => a.status === 'pending' && a.approverId === currentUserId,
    );
    setPendingCount(pending.length);
    setMyPending(pending.slice(0, 5));

    // 最新公告：置顶优先，按时间倒序，最多5条
    const sorted = [...notices].sort((a, b) => {
      if (a.top !== b.top) return a.top ? -1 : 1;
      return b.publishTime.localeCompare(a.publishTime);
    });
    setRecentNotices(sorted.slice(0, 5));
  }, []);

  const stats = [
    { label: '公文数', count: docCount, icon: FileText, color: 'bg-blue-500' },
    { label: '待审批', count: pendingCount, icon: CheckSquare, color: 'bg-amber-500' },
    { label: '公告数', count: noticeCount, icon: Bell, color: 'bg-red-500' },
  ];

  const handleQuickEntryClick = (path: string) => {
    if (path) navigate(path);
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      审批: 'bg-blue-50 text-blue-700 border-blue-200',
      采购: 'bg-purple-50 text-purple-700 border-purple-200',
      请假: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      报销: 'bg-amber-50 text-amber-700 border-amber-200',
      用印: 'bg-pink-50 text-pink-700 border-pink-200',
    };
    return (
      <Badge
        variant="outline"
        className={`text-[10px] border ${colors[type] || 'bg-slate-50 text-slate-700 border-slate-200'}`}
      >
        {type}
      </Badge>
    );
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
              <p className="text-blue-100 text-sm">工作日</p>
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
                      onClick={() => handleQuickEntryClick(entry.path)}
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
              {myPending.length === 0 ? (
                <div className="py-12 text-center text-sm text-slate-400">
                  <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                  暂无待办事项
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myPending.map((item) => (
                    <div
                      key={item.id}
                      className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center"
                      onClick={() => navigate('/hospital/oa/approval')}
                    >
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          {getTypeBadge(item.type)}
                          {item.urgent && (
                            <Badge variant="destructive" className="text-[10px]">紧急</Badge>
                          )}
                          <span className="text-sm text-slate-700">{item.title}</span>
                        </div>
                        <div className="text-xs text-slate-400 mt-1">
                          发起人：{item.applicantName} · {item.applyTime}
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
            {recentNotices.length === 0 ? (
              <div className="py-12 text-center text-sm text-slate-400">
                <Bell className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                暂无公告通知
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {recentNotices.map((notice) => (
                  <div
                    key={notice.id}
                    className="px-3 py-2.5 hover:bg-slate-50 cursor-pointer"
                    onClick={() => navigate('/hospital/oa/notice')}
                  >
                    <div className="flex items-start gap-2">
                      {notice.top && <Pin size={12} className="text-red-500 mt-0.5 flex-shrink-0" />}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm ${notice.top ? 'text-red-600' : 'text-slate-700'} truncate`}>
                          {notice.title}
                        </p>
                        <div className="flex items-center justify-between mt-1 text-xs text-slate-400">
                          <span>{notice.dept}</span>
                          <span>{notice.publishTime.slice(0, 10)}</span>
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
