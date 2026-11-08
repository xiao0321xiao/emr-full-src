import { useEffect, useState } from 'react';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useAdminAuth } from '@client/src/hooks/useAdminAuth';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { FileText, Plus, Search, Trash2, Edit3 } from 'lucide-react';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';

interface EmailTemplateItem {
  id: string;
  name: string;
  type: string;
  updatedAt: string;
  enabled: boolean;
}

const mockTemplates: EmailTemplateItem[] = [
  { id: '1', name: '检验报告通知', type: '检验报告', updatedAt: '2026-11-01 10:30', enabled: true },
  { id: '2', name: '入院通知', type: '住院通知', updatedAt: '2026-10-28 15:20', enabled: true },
  { id: '3', name: '出院小结通知', type: '出院通知', updatedAt: '2026-10-25 09:15', enabled: true },
  { id: '4', name: '预约确认', type: '预约通知', updatedAt: '2026-10-20 14:00', enabled: false },
];

export default function AdminEmailTemplatesPage() {
  const { isAuthenticated, loading } = useAdminAuth();
  const [templates, setTemplates] = useState<EmailTemplateItem[]>(mockTemplates);
  const [keyword, setKeyword] = useState('');

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      window.location.href = '/admin/login';
    }
  }, [isAuthenticated, loading]);

  const filtered = templates.filter((t) =>
    t.name.includes(keyword) || t.type.includes(keyword)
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
            <h1 className="text-2xl font-bold text-gray-800">邮件模板管理</h1>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              新建模板
            </Button>
          </div>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-4">
                <div className="flex-1 max-w-md">
                  <Input
                    placeholder="搜索模板名称..."
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {filtered.map((tpl) => (
                  <div
                    key={tpl.id}
                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="font-medium text-gray-800">{tpl.name}</div>
                        <div className="text-sm text-gray-500">{tpl.type} · 更新于 {tpl.updatedAt}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={tpl.enabled ? 'default' : 'secondary'}>
                        {tpl.enabled ? '已启用' : '已停用'}
                      </Badge>
                      <Button variant="outline" size="sm">
                        <Edit3 className="w-4 h-4 mr-1" />编辑
                      </Button>
                      <Button variant="outline" size="sm" className="text-red-600">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {filtered.length === 0 && (
                  <div className="text-center py-12 text-gray-400">
                    <FileText className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>暂无匹配的模板</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
