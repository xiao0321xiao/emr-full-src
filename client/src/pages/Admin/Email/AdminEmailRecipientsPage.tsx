import { useEffect, useState } from 'react';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Users, Plus, Search, Trash2, Edit3, Mail } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';

interface EmailRecipientGroup {
  id: string;
  name: string;
  count: number;
  description: string;
  updatedAt: string;
}

const mockGroups: EmailRecipientGroup[] = [
  { id: '1', name: '全体患者', count: 1280, description: '所有在院及门诊患者', updatedAt: '2026-11-01 10:30' },
  { id: '2', name: '住院患者', count: 256, description: '当前在院患者', updatedAt: '2026-11-08 08:00' },
  { id: '3', name: '门诊患者', count: 1024, description: '近30天门诊患者', updatedAt: '2026-11-07 20:00' },
  { id: '4', name: '体检客户', count: 520, description: '年度体检客户', updatedAt: '2026-10-28 15:20' },
];

export default function AdminEmailRecipientsPage() {
  const { isAuthenticated, loading } = useAdminAuth();
  const [groups, setGroups] = useState<EmailRecipientGroup[]>(mockGroups);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = '/admin/login';
    }
  }, [isAuthenticated, loading]);

  const filtered = groups.filter((g) =>
    g.name.includes(keyword) || g.description.includes(keyword)
  );

  if (loading || !isAuthenticated) {
    return <div className="p-8">加载中...</div>;
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <AdminEmailSidebar />
      <div className="flex-1 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-800">收件人管理</h1>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              新建分组
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex-1 max-w-md">
                  <Input
                    placeholder="搜索分组名称..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                {filtered.map((group) => (
                  <div
                    key={group.id}
                    className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                          <Users className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">{group.name}</div>
                          <div className="text-sm text-gray-500">{group.count} 人</div>
                        </div>
                      </div>
                      <Badge variant="secondary">动态</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{group.description}</p>
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>更新于 {group.updatedAt}</span>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit3 className="w-4 h-4 mr-1" />编辑
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {filtered.length === 0 && (
                <div className="text-center py-12 text-gray-400">
                  <Users className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>暂无匹配的分组</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
