import { useState, useEffect } from 'react';
import {
  MessageSquare,
  Bell,
  Calendar,
  FileText,
  Heart,
  ChevronRight,
  Search,
} from 'lucide-react';
import { Card, CardContent } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';

interface Message {
  id: string;
  type: 'appointment' | 'report' | 'system' | 'health' | 'announcement';
  title: string;
  content: string;
  time: string;
  unread: boolean;
}

const typeConfig = {
  appointment: { label: '预约', icon: Calendar, color: 'bg-blue-100 text-blue-600' },
  report: { label: '报告', icon: FileText, color: 'bg-emerald-100 text-emerald-600' },
  system: { label: '系统', icon: Bell, color: 'bg-purple-100 text-purple-600' },
  health: { label: '健康', icon: Heart, color: 'bg-red-100 text-red-600' },
  announcement: { label: '公告', icon: MessageSquare, color: 'bg-amber-100 text-amber-600' },
};

function generateMessages(): Message[] {
  const now = new Date();
  return [
    {
      id: 'msg-1',
      type: 'appointment',
      title: '预约成功提醒',
      content: '您预约的门诊号已成功，请按预约时间准时到达相应科室就诊。',
      time: '10分钟前',
      unread: true,
    },
    {
      id: 'msg-2',
      type: 'report',
      title: '检验报告已出',
      content: '您有新的检验报告已出具，请在"报告查询"中查看详细结果，如有疑问请咨询医生。',
      time: '2小时前',
      unread: true,
    },
    {
      id: 'msg-3',
      type: 'system',
      title: '系统通知',
      content: '医院移动端已上线线上缴费功能，您可以直接在APP中支付检查费用，免去排队。',
      time: '昨天 18:30',
      unread: false,
    },
    {
      id: 'msg-4',
      type: 'health',
      title: '健康提醒',
      content: '根据您的健康档案，建议您近期进行血压监测，保持规律作息和低盐饮食。',
      time: '2天前',
      unread: false,
    },
    {
      id: 'msg-5',
      type: 'appointment',
      title: '复诊提醒',
      content: '温馨提示：您上次就诊后已有一段时间，建议定期复查，关注身体指标变化。',
      time: '3天前',
      unread: false,
    },
    {
      id: 'msg-6',
      type: 'announcement',
      title: '医院公告',
      content: '节假日期间门诊安排有调整，急诊科24小时正常开放，请合理安排就诊时间。',
      time: '5天前',
      unread: false,
    },
  ];
}

export default function MhMessagePage() {
  const [activeTab, setActiveTab] = useState('all');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('mh_messages') || 'null');
      if (saved && saved.length > 0) {
        setMessages(saved);
      } else {
        const initial = generateMessages();
        setMessages(initial);
        localStorage.setItem('mh_messages', JSON.stringify(initial));
      }
    } catch {
      setMessages(generateMessages());
    }
  }, []);

  const saveMessages = (list: Message[]) => {
    setMessages(list);
    try {
      localStorage.setItem('mh_messages', JSON.stringify(list));
    } catch {
      // ignore
    }
  };

  const unreadCount = messages.filter((m) => m.unread).length;

  const filtered = messages.filter((m) => {
    if (activeTab !== 'all' && m.type !== activeTab) return false;
    if (searchKeyword && !m.title.includes(searchKeyword) && !m.content.includes(searchKeyword)) return false;
    return true;
  });

  const markAllRead = () => {
    const updated = messages.map((m) => ({ ...m, unread: false }));
    saveMessages(updated);
  };

  const markOneRead = (id: string) => {
    const updated = messages.map((m) => (m.id === id ? { ...m, unread: false } : m));
    saveMessages(updated);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50">
      {/* 顶部栏 */}
      <div className="bg-white sticky top-0 z-10 border-b border-slate-200 flex-shrink-0">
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

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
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
                <button
                  onClick={markAllRead}
                  className="text-xs text-blue-600 hover:text-blue-700"
                >
                  全部已读
                </button>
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

            {(['all', 'appointment', 'report', 'system', 'health'] as const).map((tab) => (
              <TabsContent key={tab} value={tab} className="p-0">
                <MessageList
                  messages={filtered}
                  onRead={markOneRead}
                />
              </TabsContent>
            ))}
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

function MessageList({ messages, onRead }: { messages: Message[]; onRead: (id: string) => void }) {
  return (
    <div className="divide-y divide-slate-100">
      {messages.map((msg) => {
        const config = typeConfig[msg.type as keyof typeof typeConfig];
        const Icon = config.icon;
        return (
          <div
            key={msg.id}
            onClick={() => onRead(msg.id)}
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
