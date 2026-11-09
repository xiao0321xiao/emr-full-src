import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { logger } from '@lark-apaas/client-toolkit/logger';
import { toast } from 'sonner';
import AdminEmailSidebar from '@client/src/components/AdminEmailSidebar';
import { useHisAuth } from '@client/src/hooks/useHisAuth';
import {
  getEmailTemplates,
  getEmailTemplate,
  updateEmailTemplate,
  resetEmailTemplate,
  previewEmailTemplate,
  testEmailTemplate,
  testEmailTemplateByContent,
} from '@client/src/api/email-management';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogTrigger,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Badge } from '@client/src/components/ui/badge';
import {
  FileText,
  Plus,
  Search,
  Trash2,
  Edit3,
  Loader2,
  AlertTriangle,
  Eye,
  RotateCcw,
  Copy,
  Send,
} from 'lucide-react';
import type { EmailTemplate, EmailDocType } from '@shared/api.interface';
import {
  EMAIL_DOC_TYPE_LABELS,
  EMAIL_TEMPLATE_VARIABLES,
} from '@shared/api.interface';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { formatSendTime } from '@client/src/utils/email-templates';

const AdminEmailTemplatesPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useHisAuth();

  const [templates, setTemplates] = useState<EmailTemplate[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [keyword, setKeyword] = useState('');

  // 编辑弹窗
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editSubject, setEditSubject] = useState('');
  const [editBody, setEditBody] = useState('');
  const [editDocType, setEditDocType] = useState<EmailDocType | ''>('');
  const [editDocName, setEditDocName] = useState('');
  const [saving, setSaving] = useState(false);

  // 预览弹窗
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewSubject, setPreviewSubject] = useState('');
  const [previewBody, setPreviewBody] = useState('');
  const [previewLoading, setPreviewLoading] = useState(false);

  // 测试发送状态
  const [sendingId, setSendingId] = useState<string | null>(null);

  // 预览弹窗中的模板 ID（用于测试发送按钮）
  const [previewTemplateId, setPreviewTemplateId] = useState<string | null>(null);

  const bodyTextareaRef = useRef<HTMLTextAreaElement>(null);

  const fetchTemplates = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const result = await getEmailTemplates();
      setTemplates(result.items);
    } catch (err: unknown) {
      logger.error('加载邮件模板失败', err);
      const axiosErr = err as {
        response?: { status?: number; data?: { error?: { message?: string } } };
      };
      if (axiosErr.response?.status === 401) {
        navigate('/his/login', { replace: true });
        return;
      }
      setError(
        axiosErr.response?.data?.error?.message || '加载失败，请稍后重试',
      );
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    if (authLoading) return;
    if (!isAuthenticated) {
      navigate('/his/login', { replace: true });
      return;
    }
    void fetchTemplates();
  }, [isAuthenticated, authLoading, navigate, fetchTemplates]);

  const handleEdit = async (tpl: EmailTemplate) => {
    setEditingId(tpl.id);
    setEditSubject(tpl.subject);
    setEditBody(tpl.bodyHtml);
    setEditDocType(tpl.docType);
    setEditDocName(tpl.docName);
    setEditDialogOpen(true);
  };

  const handleSave = async () => {
    if (!editingId) return;
    if (!editSubject.trim()) {
      toast.error('请填写邮件主题');
      return;
    }
    if (!editBody.trim()) {
      toast.error('请填写邮件正文');
      return;
    }
    setSaving(true);
    try {
      await updateEmailTemplate(editingId, {
        subject: editSubject.trim(),
        bodyHtml: editBody.trim(),
      });
      toast.success('模板已保存');
      setEditDialogOpen(false);
      void fetchTemplates();
    } catch (err: unknown) {
      logger.error('保存模板失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '保存失败，请稍后重试';
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  const handleReset = async (id: string) => {
    if (!await showConfirm('确定要重置为默认模板吗？当前修改将丢失。')) return;
    try {
      await resetEmailTemplate(id);
      toast.success('已重置为默认模板');
      void fetchTemplates();
    } catch (err: unknown) {
      logger.error('重置模板失败', err);
      toast.error('重置失败，请稍后重试');
    }
  };

  const handleTestSend = async (id: string) => {
    if (!await showConfirm('确定要发送测试邮件到 leke2024@yeah.net 吗？')) return;
    setSendingId(id);
    try {
      const result = await testEmailTemplate(id, 'leke2024@yeah.net');
      if (result.ok) {
        toast.success('测试邮件已发送至 leke2024@yeah.net');
      } else {
        toast.error('发送失败：' + (result.error || '未知错误'));
      }
    } catch (err: unknown) {
      logger.error('模板测试发送失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '发送失败，请稍后重试';
      toast.error('发送失败：' + msg);
    } finally {
      setSendingId(null);
    }
  };

  const handlePreview = async (templateId?: string) => {
    if (!editDocType && !templateId) return;
    setPreviewLoading(true);
    try {
      const result = await previewEmailTemplate({
        docType: editDocType || '',
        subject: editSubject,
        bodyHtml: editBody,
      });
      setPreviewSubject(result.subject);
      setPreviewBody(result.bodyHtml);
      setPreviewTemplateId(templateId || editingId);
      setPreviewOpen(true);
    } catch (err: unknown) {
      logger.error('预览失败', err);
      toast.error('预览失败，请稍后重试');
    } finally {
      setPreviewLoading(false);
    }
  };

  // 列表页直接预览模板
  const handlePreviewFromList = async (tpl: EmailTemplate) => {
    setEditingId(tpl.id);
    setEditSubject(tpl.subject);
    setEditBody(tpl.bodyHtml);
    setEditDocType(tpl.docType);
    setEditDocName(tpl.docName);
    await handlePreview(tpl.id);
  };

  // 预览中点击链接拦截
  const handlePreviewClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'A' || target.closest('a')) {
      e.preventDefault();
      toast.info('该链接为收件人端跳转，预览环境不生效');
    }
  };

  // 预览弹窗内测试发送（用当前编辑器内容，保证预览=发送）
  const handlePreviewTestSend = async () => {
    if (!editDocType) return;
    if (!await showConfirm('确定要发送测试邮件到 leke2024@yeah.net 吗？')) return;
    setSendingId(previewTemplateId || 'preview-content');
    setPreviewOpen(false);
    try {
      const result = await testEmailTemplateByContent({
        docType: editDocType,
        subject: editSubject,
        bodyHtml: editBody,
        to: 'leke2024@yeah.net',
      });
      if (result.ok) {
        toast.success('测试邮件已发送至 leke2024@yeah.net');
      } else {
        toast.error('发送失败：' + (result.error || '未知错误'));
      }
    } catch (err: unknown) {
      logger.error('模板测试发送失败', err);
      const axiosErr = err as {
        response?: { data?: { error?: { message?: string } } };
      };
      const msg =
        axiosErr.response?.data?.error?.message || '发送失败，请稍后重试';
      toast.error('发送失败：' + msg);
    } finally {
      setSendingId(null);
    }
  };

  const insertVariable = (key: string) => {
    const textarea = bodyTextareaRef.current;
    if (!textarea) {
      setEditBody((prev) => prev + key);
      return;
    }
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const before = editBody.substring(0, start);
    const after = editBody.substring(end);
    const newBody = before + key + after;
    setEditBody(newBody);
    // 光标移到插入位置后
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + key.length, start + key.length);
    }, 0);
  };

  const copySubjectVariable = (key: string) => {
    setEditSubject((prev) => prev + key);
    toast.success(`已插入变量 ${key}`);
  };

  if (!isAuthenticated) return null;

  const filtered = templates.filter(
    (t: EmailTemplate) =>
      t.subject.includes(keyword) ||
      t.docName.includes(keyword) ||
      t.docType.includes(keyword),
  );

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f7fafc' }}>
      <AdminEmailSidebar />
      <main className="flex-1 p-6 overflow-auto">
        <div className="mx-auto" style={{ maxWidth: '960px' }}>
          {/* 页面标题 */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-lg flex items-center justify-center"
                style={{ backgroundColor: '#3182ce' }}
              >
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">邮件模板</h1>
                <p className="text-[13px] text-gray-500">
                  管理各类通知邮件的主题与正文模板
                </p>
              </div>
            </div>
          </div>

          {/* 错误提示 */}
          {error && (
            <div
              className="flex items-center gap-2 p-4 rounded-lg mb-4"
              style={{ backgroundColor: '#fef2f2', color: '#c53030' }}
            >
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <span className="text-[14px]">{error}</span>
            </div>
          )}

          {loading ? (
            <div
              className="bg-white rounded-lg flex items-center justify-center py-16"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              <Loader2
                className="w-8 h-8 animate-spin"
                style={{ color: '#3182ce' }}
              />
              <span className="ml-3 text-gray-500">加载中...</span>
            </div>
          ) : (
            <div
              className="bg-white rounded-lg overflow-hidden"
              style={{ boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}
            >
              {/* 搜索栏 */}
              <div className="p-4 border-b border-gray-100">
                <div className="flex items-center gap-4">
                  <div className="flex-1 max-w-md relative">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="搜索模板名称..."
                      value={keyword}
                      onChange={(e) => setKeyword(e.target.value)}
                      className="pl-9"
                    />
                  </div>
                </div>
              </div>

              {/* 模板列表 */}
              <div className="divide-y divide-gray-100">
                {filtered.map((tpl: EmailTemplate) => (
                  <div
                    key={tpl.id}
                    className="p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                          style={{
                            backgroundColor: '#ebf8ff',
                            color: '#3182ce',
                          }}
                        >
                          <FileText className="w-5 h-5" />
                        </div>
                        <div>
                          <div className="font-medium text-gray-800">
                            {tpl.docName}
                          </div>
                          <div className="text-[13px] text-gray-500 mt-0.5">
                            主题：{tpl.subject}
                          </div>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline" className="text-[11px]">
                              {EMAIL_DOC_TYPE_LABELS[tpl.docType] ?? tpl.docType}
                            </Badge>
                            {tpl.isDefault && (
                              <Badge
                                variant="secondary"
                                className="text-[11px]"
                              >
                                系统默认
                              </Badge>
                            )}
                            <span className="text-[12px] text-gray-400">
                              更新于{' '}
                              {new Date(tpl.updatedAt).toLocaleString('zh-CN', {
                                year: 'numeric',
                                month: '2-digit',
                                day: '2-digit',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handlePreviewFromList(tpl)}
                        >
                          <Eye className="w-4 h-4 mr-1" />
                          预览
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(tpl)}
                        >
                          <Edit3 className="w-4 h-4 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleReset(tpl.id)}
                        >
                          <RotateCcw className="w-4 h-4 mr-1" />
                          重置
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => void handleTestSend(tpl.id)}
                          disabled={sendingId === tpl.id}
                        >
                          {sendingId === tpl.id ? (
                            <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                          ) : (
                            <Send className="w-4 h-4 mr-1" />
                          )}
                          测试发送
                        </Button>
                      </div>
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
            </div>
          )}
        </div>
      </main>

      {/* 编辑弹窗 */}
      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              编辑模板 - {editDocName}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="tpl-subject">邮件主题</Label>
              <Input
                id="tpl-subject"
                value={editSubject}
                onChange={(e) => setEditSubject(e.target.value)}
                placeholder="请输入邮件主题"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="tpl-body">邮件正文（支持 HTML）</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void handlePreview()}
                  disabled={previewLoading}
                >
                  {previewLoading ? (
                    <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                  ) : (
                    <Eye className="w-4 h-4 mr-1" />
                  )}
                  预览效果
                </Button>
              </div>
              <Textarea
                id="tpl-body"
                ref={bodyTextareaRef}
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                placeholder="请输入邮件正文，支持 HTML 标签和变量"
                rows={12}
                className="font-mono text-sm"
              />
            </div>

            <div className="space-y-2">
              <Label>可用变量（点击插入到光标处）</Label>
              <div className="flex flex-wrap gap-2">
                {EMAIL_TEMPLATE_VARIABLES.map((v) => (
                  <button
                    key={v.key}
                    type="button"
                    onClick={() => insertVariable(v.key)}
                    className="px-2.5 py-1 text-xs rounded-md border border-gray-200 bg-gray-50 hover:bg-blue-50 hover:border-blue-200 hover:text-blue-700 transition-colors"
                    title={`${v.label}：${v.key}`}
                  >
                    <span className="font-mono">{v.key}</span>
                    <span className="text-gray-500 ml-1">{v.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setEditDialogOpen(false)}
            >
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              保存模板
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 预览弹窗（A4 邮件详情视图） */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-0">
          <DialogHeader className="px-6 pt-5 pb-3 border-b border-gray-100">
            <DialogTitle>邮件详情预览</DialogTitle>
          </DialogHeader>

          {/* 邮件头部信息 */}
          <div className="px-6 py-4 border-b border-gray-100 bg-gray-50">
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-3">
                <span className="text-gray-500 w-16 flex-shrink-0 pt-0.5">主题：</span>
                <span className="font-medium text-gray-800 flex-1">{previewSubject}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-gray-500 w-16 flex-shrink-0 pt-0.5">收件人：</span>
                <span className="text-gray-700 flex-1">leke2024@yeah.net</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-gray-500 w-16 flex-shrink-0 pt-0.5">发送时间：</span>
                <span className="text-gray-700 flex-1">{formatSendTime()}</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="text-gray-500 w-16 flex-shrink-0 pt-0.5">状态：</span>
                <span className="flex items-center gap-1.5">
                  <span
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ backgroundColor: '#38a169' }}
                  />
                  <span style={{ color: '#38a169' }}>发送成功（预览模拟）</span>
                </span>
              </div>
            </div>
          </div>

          {/* A4 邮件内容区（iframe 渲染，与收到的邮件 1:1） */}
          <div
            className="flex-1 overflow-auto flex justify-center"
            style={{ backgroundColor: '#e2e8f0', padding: '24px 16px' }}
          >
            <iframe
              title="邮件预览"
              srcDoc={previewBody}
              style={{
                width: '830px',
                minHeight: '1180px',
                border: 'none',
                flexShrink: 0,
                background: '#e2e8f0',
              }}
              sandbox="allow-same-origin"
            />
          </div>

          <DialogFooter className="px-6 py-3 border-t border-gray-100">
            <div className="flex items-center gap-2 w-full justify-between">
              <div className="text-xs text-gray-400">
                提示：预览内点击链接不会真实跳转
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={handlePreviewTestSend}
                  disabled={sendingId === previewTemplateId}
                >
                  {sendingId === previewTemplateId ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 mr-2" />
                  )}
                  测试发送
                </Button>
                <Button onClick={() => setPreviewOpen(false)}>关闭</Button>
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminEmailTemplatesPage;
