import { useState, useEffect, useCallback } from 'react';
import { Bell, Plus, Calendar, Edit2, Trash2, Eye, Loader2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { Checkbox } from '@client/src/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';
import { toast } from 'sonner';
import {
  listAnnouncements,
  createAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '@client/src/api/his';
import type { Announcement } from '@shared/api.interface';

export default function AnnouncementPage() {
  const [list, setList] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewItem, setViewItem] = useState<Announcement | null>(null);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isActive, setIsActive] = useState(true);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listAnnouncements({ page: 1, pageSize: 100 });
      setList(res.items);
    } catch (err) {
      toast.error('加载公告列表失败');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchList();
  }, [fetchList]);

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setContent('');
    setIsActive(true);
    setDialogOpen(true);
  };

  const openView = (item: Announcement) => {
    setViewItem(item);
    setViewOpen(true);
  };

  const openEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setContent(item.content);
    setIsActive(item.isActive);
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!title.trim()) {
      toast.error('请输入公告标题');
      return;
    }
    if (!content.trim()) {
      toast.error('请输入公告内容');
      return;
    }

    try {
      if (editingId) {
        await updateAnnouncement(editingId, {
          title: title.trim(),
          content,
          isActive,
        });
        toast.success('公告已更新');
      } else {
        await createAnnouncement({
          title: title.trim(),
          content,
          isActive,
        });
        toast.success('公告已发布');
      }
      setDialogOpen(false);
      void fetchList();
    } catch (err) {
      toast.error(editingId ? '更新失败' : '发布失败');
    }
  };

  const confirmDelete = (id: string) => {
    setDeleteTargetId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = async () => {
    if (!deleteTargetId) return;
    try {
      await deleteAnnouncement(deleteTargetId);
      toast.success('公告已删除');
      setDeleteConfirmOpen(false);
      setDeleteTargetId(null);
      void fetchList();
    } catch (err) {
      toast.error('删除失败');
    }
  };

  const sortedList = [...list].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  };

  const truncate = (text: string, maxLen: number) => {
    if (text.length <= maxLen) return text;
    return text.slice(0, maxLen) + '...';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">公告管理</h1>
          <p className="text-sm text-slate-500 mt-1">管理站内通知与公告发布</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="w-4 h-4 mr-2" />
          发布公告
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Bell className="w-4 h-4 text-blue-600" />
            公告列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-60">标题</TableHead>
                  <TableHead>内容摘要</TableHead>
                  <TableHead className="w-32">状态</TableHead>
                  <TableHead className="w-44">创建时间</TableHead>
                  <TableHead className="w-48 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-12 text-sm">
                      <Loader2 className="w-5 h-5 mx-auto animate-spin" />
                      <div className="mt-2">加载中...</div>
                    </TableCell>
                  </TableRow>
                ) : sortedList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center text-slate-400 py-12 text-sm">
                      暂无公告，点击右上角"发布公告"创建第一条
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedList.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium text-slate-700">
                        {item.title}
                      </TableCell>
                      <TableCell className="text-slate-600">
                        {truncate(item.content, 60)}
                      </TableCell>
                      <TableCell>
                        <Badge className={item.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                          {item.isActive ? '已发布' : '草稿'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(item.createdAt)}
                        </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" onClick={() => openView(item)}>
                          <Eye className="w-3.5 h-3.5 mr-1" />
                          查看
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => openEdit(item)}>
                          <Edit2 className="w-3.5 h-3.5 mr-1" />
                          编辑
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-500 hover:text-red-600 hover:bg-red-50"
                          onClick={() => confirmDelete(item.id)}
                        >
                          <Trash2 className="w-3.5 h-3.5 mr-1" />
                          删除
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingId ? '编辑公告' : '发布公告'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="ann-title">公告标题 <span className="text-red-500">*</span></Label>
              <Input
                id="ann-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="请输入公告标题"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="ann-content">公告内容 <span className="text-red-500">*</span></Label>
              <Textarea
                id="ann-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请输入公告内容..."
                rows={5}
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="ann-active"
                checked={isActive}
                onCheckedChange={(v) => setIsActive(!!v)}
              />
              <label htmlFor="ann-active" className="text-sm text-slate-700 cursor-pointer">
                立即发布（取消勾选则存为草稿）
              </label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSubmit}>
              {editingId ? '保存修改' : '发布'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewItem?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {viewItem ? formatDate(viewItem.createdAt) : ''}
              </div>
              <Badge className={viewItem?.isActive ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                {viewItem?.isActive ? '已发布' : '草稿'}
              </Badge>
            </div>
            <div className="border-t border-slate-100 pt-4">
              <div className="text-slate-700 whitespace-pre-wrap leading-relaxed">
                {viewItem?.content || '暂无内容'}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
          </DialogHeader>
          <div className="py-2 text-sm text-slate-600">
            确定要删除这条公告吗？删除后不可恢复。
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirmOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
