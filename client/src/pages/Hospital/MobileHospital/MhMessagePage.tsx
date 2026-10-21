import { useState } from 'react';
import {
  MessageSquare,
  Bell,
  Calendar,
  FileText,
  Heart,
  ChevronRight,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';

const MESSAGES = [
  {
    id: 1,
    type: 'appointment',
    title: '预约成功提醒',
    content: '您预约的内科张医生门诊已成功，就诊时间：2024-01-16 上午 09:00-09:30，请准时到达。',
    time: '10分钟前',
    unread: true,
  },
  {
    id: 2,
    type: 'report',
    title: '检验报告已出',
    content: '您的血常规检验报告已出具，请在"报告查询"中查看详细结果，如有疑问请咨询医生。',
    time: '2小时前',
    unread: true,
  },
  {
    id: 3,
    type: 'system',
    title: '系统通知',
    content: '医院公众号已上线线上缴费功能，您可以在小程序中直接支付检查费用，免去排队。',
    time: '昨天 18:30',
    unread: false,
  },
  {
    id: 4,
    type: 'health',
    title: '健康提醒',
    content: '根据您的健康档案，建议您近期进行血压监测，保持规律作息和低盐饮食。',
    time: '2天前',
    unread: false,
  },
  {
    id: 5,
    type: 'appointment',
    title: '复诊提醒',
    content: '温馨提示：您在3个月前进行了体检，建议您定期复查，关注身体指标变化。',
    time: '3天前',
    unread: false,
  },
  {
    id: 6,
    type: 'announcement',
    title: '医院公告',
    content: '春节期间（1月28日-2月3日）门诊安排调整，急诊科24小时正常开放，请合理安排就诊时间。',
    time: '5天前',
    unread: false,
  },
];

const typeConfig = {
  appointment: { label: '预约', icon: Calendar, color: 'bg-blue-100 text-blue-600' },
  report: { label: '报告', icon: FileText, color: 'bg-emerald-100 text-emerald-600' },
  system: { label: '系统', icon: Bell, color: 'bg-purple-100 text-purple-600' },
  health: { label: '健康', icon: Heart, color: 'bg-red-100 text-red-600' },
  announcement: { label: '公告', icon: MessageSquare, color: 'bg-amber-100 text-amber-600' },
};

export default function MhMessagePage() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');

  const unreadCount = MESSAGES.filter((m) => m.unread).length;

  const filtered = MESSAGES.filter((m) => {
    if (activeTab !== 'all' && m.type !== activeTab) return false;
    if (searchKeyword && !m.title.includes(searchKeyword) && !m.content.includes(searchKeyword)) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      {/* 顶部栏 */}
      <div className="bg-white sticky top-0 z-10 border-b border-slate-200">
        <div className="px-4 py-3">
          <h1 className="text-lg font-bold text-slate-800 text-center">消息中心</h1>
        </div>
        <div className="px-4 pb-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <Input
              className="h-9 pl-9 text-sm bg-slate-50"
              placeholder="搜索消息"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* 未读提示 */}
        {unreadCount > 0 && (
          <Card className="overflow-hidden bg-blue-50 border-blue-200">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-blue-700">
                    您有 <span className="font-bold">{unreadCount}</span> 条未读消息
                  </span>
                </div>
                <button className="text-xs text-blue-600 hover:text-blue-700">全部已读</button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 分类页签 */}
        <Card className="overflow-hidden">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <div className="px-2 pt-2">
              <TabsList className="w-full grid grid-cols-5">
                <TabsTrigger value="all">全部</TabsTrigger>
                <TabsTrigger value="appointment">预约</TabsTrigger>
                <TabsTrigger value="report">报告</TabsTrigger>
                <TabsTrigger value="system">系统</TabsTrigger>
                <TabsTrigger value="health">健康</TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="all" className="p-0">
              <MessageList messages={filtered} />
            </TabsContent>
            <TabsContent value="appointment" className="p-0">
              <MessageList messages={filtered} />
            </TabsContent>
            <TabsContent value="report" className="p-0">
              <MessageList messages={filtered} />
            </TabsContent>
            <TabsContent value="system" className="p-0">
              <MessageList messages={filtered} />
            </TabsContent>
            <TabsContent value="health" className="p-0">
              <MessageList messages={filtered} />
            </TabsContent>
          </Tabs>
        </Card>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <p className="text-slate-400 text-sm">暂无消息</p>
          </div>
        )}
      </div>
    </div>
  );
}

function MessageList({ messages }: { messages: typeof MESSAGES }) {
  return (
    <div className="divide-y divide-slate-100">
      {messages.map((msg) => {
        const config = typeConfig[msg.type as keyof typeof typeConfig];
        const Icon = config.icon;
        return (
          <div
            key={msg.id}
            className={`p-4 flex gap-3 hover:bg-slate-50 cursor-pointer ${msg.unread ? 'bg-blue-50/30' : ''}`}
          >
            <div className={`w-10 h-10 rounded-full ${config.color} flex items-center justify-center flex-shrink-0`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className={`font-medium text-sm ${msg.unread ? 'text-slate-800' : 'text-slate-600'}`}>
                    {msg.title}
                  </span>
                  {msg.unread && (
                    <span className="w-2 h-2 rounded-full bg-red-500 flex-shrink-0" />
                  )}
                </div>
                <span className="text-xs text-slate-400 flex-shrink-0">{msg.time}</span>
              </div>
              <p className="text-sm text-slate-500 mt-1 line-clamp-2">{msg.content}</p>
            </div>
            <ChevronRight className="w-4 h-4 text-slate-300 flex-shrink-0 self-center" />
          </div>
        );
      })}
    </div>
  );
}
