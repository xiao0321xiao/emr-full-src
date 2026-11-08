import { useEffect, useState } from 'react';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Mail, Search, CheckCircle2, XCircle, Clock, AlertTriangle } from 'lucide-react';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';

interface EmailLogItem {
  id: string;
  subject: string;
  recipient: string;
  status: 'sent' | 'failed' | 'sending';
  sentAt: string;
  type: string;
}

const mockLogs: EmailLogItem[] = [
  { id: '1', subject: '【乐康医院】检验报告已出', recipient: 'zhang***@example.com', status: 'sent', sentAt: '2026-11-08 09:30', type: '检验报告' },
  { id: '2', subject: '【乐康医院】入院办理通知', recipient: 'li***@example.com', status: 'sent', sentAt: '2026-11-08 08:15', type: '住院通知' },
  { id: '3', subject: '【乐康医院】预约确认', recipient: 'wang***@example.com', status: 'failed', sentAt: '2026-11-07 16:45', type: '预约通知' },
  { id: '4', subject: '【乐康医院】出院小结', recipient: 'zhao***@example.com', status: 'sent', sentAt: '2026-11-07 14:20', type: '出院通知' },
  { id: '5', subject: '【乐康医院】检查提醒', recipient: 'sun***@example.com', status: 'sending', sentAt: '2026-11-07 10:00', type: '检查通知' },
];

const statusMap = {
  sent: { label: '已发送', variant: 'default' as const, icon: CheckCircle2, color: 'text-green-600' },
  failed: { label: '发送失败', variant: 'destructive' as const, icon: XCircle, color: 'text-red-600' },
  sending: { label: '发送中', variant: 'secondary' as const, icon: Clock, color: 'text-blue-600' },
};

export default function AdminEmailLogsPage() {
  const { isAuthenticated, loading } = useAdminAuth();
  const [logs, setLogs] = useState<EmailLogItem[]>(mockLogs);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = '/admin/login';
    }
  }, [isAuthenticated, loading]);

  const filtered = logs.filter((l) =>
    l.subject.includes(keyword) || l.recipient.includes(keyword)
  );

  if (loading || !isAuthenticated) {
    return <div className="p-8">加载中...</div>;
  }

  const stats = {
    total: logs.length,
    sent: logs.filter((l) => l.status === 'sent').length,
    failed: logs.filter((l) => l.status === 'failed').length,
    sending: logs.filter((l) => l.status === 'sending').length,
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminEmailSidebar />
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-2xl font-bold text-gray-800 mb-6">发送日志</h1>

          <div className="grid grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500 mb-1">总发送量</div>
                <div className="text-2xl font-bold text-gray-800">{stats.total}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500 mb-1">成功</div>
                <div className="text-2xl font-bold text-green-600">{stats.sent}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500 mb-1">失败</div>
                <div className="text-2xl font-bold text-red-600">{stats.failed}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-sm text-gray-500 mb-1">发送中</div>
                <div className="text-2xl font-bold text-blue-600">{stats.sending}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex-1 max-w-md">
                  <Input
                    placeholder="搜索主题或收件人..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">主题</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">收件人</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">类型</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">状态</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">发送时间</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((log) => {
                      const s = statusMap[log.status];
                      const Icon = s.icon;
                      return (
                        <tr key={log.id} className="border-b border-gray-100 hover:bg-gray-50">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <Mail className="w-4 h-4 text-gray-400" />
                              <span className="text-sm text-gray-800">{log.subject}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600">{log.recipient}</td>
                          <td className="py-3 px-4 text-sm text-gray-600">{log.type}</td>
                          <td className="py-3 px-4">
                            <div className={`flex items-center gap-1.5 ${s.color}`}>
                              <Icon className="w-4 h-4" />
                              <span className="text-sm">{s.label}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-500">{log.sentAt}</td>
                        </tr>
                      );
                    })}
                    {filtered.length === 0 && (
                      <tr>
                        <td colSpan={5} className="text-center py-12 text-gray-400">
                          <Mail className="w-12 h-12 mx-auto mb-3 opacity-50" />
                          <p>暂无发送日志</p>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
