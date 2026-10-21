import { useState, useEffect } from 'react';
import { Bell, Plus, Calendar, UserRound, Edit2, Trash2, Pin, Eye, Send, Undo2 } from 'lucide-react';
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
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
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

interface Announcement {
  id: string;
  title: string;
  type: 'notice' | 'urgent' | 'system';
  content: string;
  publisher: string;
  publishTime: string;
  status: 'published' | 'draft';
  pinned: boolean;
  viewCount: number;
}

const STORAGE_KEY = 'his_announcements';

const typeMap: Record<string, { label: string; className: string }> = {
  system: { label: '系统通知', className: 'bg-blue-100 text-blue-700' },
  urgent: { label: '紧急', className: 'bg-red-100 text-red-700' },
  notice: { label: '公告', className: 'bg-amber-100 text-amber-700' },
};

function formatNow(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function loadAnnouncements(): Announcement[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Announcement[];
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore
  }
  return [];
}

export default function AnnouncementPage() {
  const [list, setList] = useState<Announcement[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [viewItem, setViewItem] = useState<Announcement | null>(null);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<'notice' | 'urgent' | 'system'>('notice');
  const [content, setContent] = useState('');
  const [publisher, setPublisher] = useState('');
  const [pinned, setPinned] = useState(false);
  const [status, setStatus] = useState<'published' | 'draft'>('published');

  useEffect(() => {
    setList(loadAnnouncements());
  }, []);

  const saveList = (items: Announcement[]) => {
    setList(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const openCreate = () => {
    setEditingId(null);
    setTitle('');
    setType('notice');
    setContent('');
    setPublisher('');
    setPinned(false);
    setStatus('published');
    setDialogOpen(true);
  };

  const openView = (item: Announcement) => {
    setViewItem(item);
    setViewOpen(true);
    // 增加浏览量
    const updated = list.map((a) =>
      a.id === item.id ? { ...a, viewCount: a.viewCount + 1 } : a
    );
    saveList(updated);
  };

  const togglePublish = (item: Announcement) => {
    const newStatus: 'published' | 'draft' = item.status === 'published' ? 'draft' : 'published';
    const updated = list.map((a) =>
      a.id === item.id ? { ...a, status: newStatus, publishTime: newStatus === 'published' ? formatNow() : a.publishTime } : a
    );
    saveList(updated);
    toast.success(newStatus === 'published' ? '公告已发布' : '公告已撤回');
  };

  const openEdit = (item: Announcement) => {
    setEditingId(item.id);
    setTitle(item.title);
    setType(item.type);
    setContent(item.content);
    setPublisher(item.publisher);
    setPinned(item.pinned);
    setStatus(item.status);
    setDialogOpen(true);
  };

  const handleSubmit = () => {
    if (!title.trim()) {
      toast.error('请输入公告标题');
      return;
    }
    if (!publisher.trim()) {
      toast.error('请输入发布人');
      return;
    }

    if (editingId) {
      const updated = list.map((item) =>
        item.id === editingId
          ? { ...item, title: title.trim(), type, content, publisher: publisher.trim(), pinned, status }
          : item
      );
      saveList(updated);
      toast.success('公告已更新');
    } else {
      const newItem: Announcement = {
        id: `ann_${Date.now()}`,
        title: title.trim(),
        type,
        content,
        publisher: publisher.trim(),
        publishTime: formatNow(),
        status,
        pinned,
        viewCount: 0,
      };
      saveList([newItem, ...list]);
      toast.success('公告已发布');
    }
    setDialogOpen(false);
  };

  const confirmDelete = (id: string) => {
    setDeleteTargetId(id);
    setDeleteConfirmOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTargetId) return;
    const filtered = list.filter((item) => item.id !== deleteTargetId);
    saveList(filtered);
    toast.success('公告已删除');
    setDeleteConfirmOpen(false);
    setDeleteTargetId(null);
  };

  const sortedList = [...list].sort((a, b) => {
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return b.publishTime.localeCompare(a.publishTime);
  });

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
                  <TableHead className="w-24">类型</TableHead>
                  <TableHead className="w-32">发布人</TableHead>
                  <TableHead className="w-40">发布时间</TableHead>
                  <TableHead className="w-20">状态</TableHead>
                  <TableHead className="w-20">浏览量</TableHead>
                  <TableHead className="w-48 text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedList.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center text-slate-400 py-12 text-sm">
                      暂无公告，点击右上角"发布公告"创建第一条
                    </TableCell>
                  </TableRow>
                ) : (
                  sortedList.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium text-slate-700">
                        <div className="flex items-center gap-2">
                          {item.pinned && <Pin className="w-3.5 h-3.5 text-red-500" />}
                          <span>{item.title}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={typeMap[item.type].className}>
                          {typeMap[item.type].label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <UserRound className="w-3.5 h-3.5 text-slate-400" />
                          {item.publisher}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1.5 text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {item.publishTime}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={item.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                          {item.status === 'published' ? '已发布' : '草稿'}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-slate-500">{item.viewCount}</TableCell>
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
                          className={item.status === 'published' ? 'text-amber-600 hover:text-amber-700 hover:bg-amber-50' : 'text-green-600 hover:text-green-700 hover:bg-green-50'}
                          onClick={() => togglePublish(item)}
                        >
                          {item.status === 'published' ? (
                            <><Undo2 className="w-3.5 h-3.5 mr-1" />撤回</>
                          ) : (
                            <><Send className="w-3.5 h-3.5 mr-1" />发布</>
                          )}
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

      {/* 新建/编辑公告对话框 */}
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
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="ann-type">公告类型</Label>
                <Select value={type} onValueChange={(v) => setType(v as 'notice' | 'urgent' | 'system')}>
                  <SelectTrigger id="ann-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="notice">公告</SelectItem>
                    <SelectItem value="urgent">紧急</SelectItem>
                    <SelectItem value="system">系统通知</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="ann-publisher">发布人 <span className="text-red-500">*</span></Label>
                <Input
                  id="ann-publisher"
                  value={publisher}
                  onChange={(e) => setPublisher(e.target.value)}
                  placeholder="如：信息科"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="ann-content">公告内容</Label>
              <Textarea
                id="ann-content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="请输入公告内容..."
                rows={5}
              />
            </div>
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Checkbox id="ann-pinned" checked={pinned} onCheckedChange={(v) => setPinned(!!v)} />
                <label htmlFor="ann-pinned" className="text-sm text-slate-700 cursor-pointer">置顶公告</label>
              </div>
              <div className="flex items-center gap-2">
                <Checkbox
                  id="ann-draft"
                  checked={status === 'draft'}
                  onCheckedChange={(v) => setStatus(v ? 'draft' : 'published')}
                />
                <label htmlFor="ann-draft" className="text-sm text-slate-700 cursor-pointer">存为草稿</label>
              </div>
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

      {/* 查看公告对话框 */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{viewItem?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1.5">
                <UserRound className="w-3.5 h-3.5" />
                {viewItem?.publisher}
              </div>
              <div className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {viewItem?.publishTime}
              </div>
              <Badge className={viewItem?.status === 'published' ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}>
                {viewItem?.status === 'published' ? '已发布' : '草稿'}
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

      {/* 删除确认对话框 */}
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
