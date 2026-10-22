import { useState, useEffect } from 'react';
import {
  Bell,
  Search,
  Pin,
  Eye,
  Plus,
  ChevronRight,
  X,
  Send,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { toast } from 'sonner';
import {
  loadOaData,
  saveOaData,
  genId,
  formatDateTime,
  type OaNotice,
} from './utils/storage';

const NOTICE_TYPES = ['通知', '公告', '通告'];
const DEPTS = ['院办公室', '人事科', '医务科', '护理部', '感控科', '信息科', '设备科', '财务科'];

export default function NoticePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showDetail, setShowDetail] = useState(false);
  const [showCreate, setShowCreate] = useState(false);
  const [currentNotice, setCurrentNotice] = useState<OaNotice | null>(null);

  const [notices, setNotices] = useState<OaNotice[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    type: '通知',
    dept: '院办公室',
    content: '',
    top: false,
  });

  useEffect(() => {
    setNotices(loadOaData<OaNotice[]>('notices', []));
  }, []);

  const sortedNotices = [...notices].sort((a, b) => {
    if (a.top !== b.top) return a.top ? -1 : 1;
    return b.publishTime.localeCompare(a.publishTime);
  });

  const filtered = sortedNotices.filter((n) => {
    const matchKw = !searchKeyword || n.title.includes(searchKeyword);
    const matchType = typeFilter === 'all' || n.type === typeFilter;
    return matchKw && matchType;
  });

  const getCurrentUser = (): { id: string; name: string } => {
    try {
      const raw = localStorage.getItem('oa_current_user');
      if (raw) {
        const u = JSON.parse(raw) as { id: string; name: string };
        return u;
      }
    } catch {
      // ignore
    }
    return { id: '', name: '未登录' };
  };

  const handleView = (notice: OaNotice) => {
    setCurrentNotice(notice);
    setShowDetail(true);
    // 增加阅读量
    const updated = notices.map((n) =>
      n.id === notice.id ? { ...n, views: n.views + 1 } : n,
    );
    setNotices(updated);
    saveOaData('notices', updated);
  };

  const handleToggleTop = (id: string) => {
    const updated = notices.map((n) =>
      n.id === id ? { ...n, top: !n.top } : n,
    );
    setNotices(updated);
    saveOaData('notices', updated);
    toast.success('已更新置顶状态');
  };

  const handleCreateSubmit = () => {
    if (!formData.title.trim()) {
      toast.error('请输入公告标题');
      return;
    }
    if (!formData.content.trim()) {
      toast.error('请输入公告内容');
      return;
    }
    const user = getCurrentUser();
    const newNotice: OaNotice = {
      id: genId('notice'),
      title: formData.title.trim(),
      type: formData.type,
      dept: formData.dept,
      content: formData.content,
      top: formData.top,
      publisherId: user.id,
      publisherName: user.name,
      publishTime: formatDateTime(new Date()),
      views: 0,
    };
    const updated = [newNotice, ...notices];
    setNotices(updated);
    saveOaData('notices', updated);
    setShowCreate(false);
    resetCreateForm();
    toast.success('公告已发布');
  };

  const resetCreateForm = () => {
    setFormData({
      title: '',
      type: '通知',
      dept: '院办公室',
      content: '',
      top: false,
    });
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      通知: 'bg-blue-50 text-blue-700 border-blue-200',
      公告: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      通告: 'bg-amber-50 text-amber-700 border-amber-200',
    };
    return (
      <Badge variant="outline" className={`text-xs border ${colors[type] || 'bg-slate-50 text-slate-700 border-slate-200'}`}>
        {type}
      </Badge>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Bell className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">通知公告</h1>
            <p className="text-sm text-slate-500">医院通知 · 公告 · 通告发布管理</p>
          </div>
        </div>
        <Button onClick={() => setShowCreate(true)}>
          <Plus className="w-4 h-4 mr-1" />
          发布公告
        </Button>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索公告标题"
              className="pl-8 text-sm h-9"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {NOTICE_TYPES.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 公告列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium">
            全部公告
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        {filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-slate-400">
            <Bell className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            暂无公告
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {filtered.map((notice) => (
              <div
                key={notice.id}
                className="px-4 py-3 hover:bg-slate-50 cursor-pointer flex items-center"
                onClick={() => handleView(notice)}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    {notice.top && <Pin size={12} className="text-red-500 flex-shrink-0" />}
                    {getTypeBadge(notice.type)}
                    <span className={`text-sm truncate ${notice.top ? 'text-red-600 font-medium' : 'text-slate-700'}`}>
                      {notice.title}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs text-slate-400 pl-5">
                    <span>{notice.dept}</span>
                    <span>{notice.publishTime.slice(0, 10)}</span>
                    <span className="flex items-center gap-1">
                      <Eye size={10} />
                      {notice.views}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    className={`text-xs px-2 py-1 rounded ${notice.top ? 'text-red-600 bg-red-50' : 'text-slate-500 hover:bg-slate-100'}`}
                    onClick={() => handleToggleTop(notice.id)}
                  >
                    {notice.top ? '取消置顶' : '置顶'}
                  </button>
                  <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0 ml-2" />
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 公告详情弹窗 */}
      <Dialog open={showDetail} onOpenChange={setShowDetail}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>公告详情</span>
              <button onClick={() => setShowDetail(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto space-y-4">
            {/* 标题区 */}
            <div className="text-center pb-4 border-b border-slate-200">
              <div className="flex items-center justify-center gap-2 mb-2">
                {currentNotice?.top && <Badge variant="destructive" className="text-xs">置顶</Badge>}
                {currentNotice && getTypeBadge(currentNotice.type)}
              </div>
              <h2 className="text-lg font-bold text-slate-800">{currentNotice?.title}</h2>
              <div className="flex items-center justify-center gap-4 mt-2 text-xs text-slate-400">
                <span>发布部门：{currentNotice?.dept}</span>
                <span>发布时间：{currentNotice?.publishTime}</span>
                <span className="flex items-center gap-1">
                  <Eye size={10} />
                  {currentNotice?.views}次阅读
                </span>
              </div>
            </div>

            {/* 正文 */}
            <div className="px-4 pb-4">
              <div className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">
                {currentNotice?.content}
              </div>
              <div className="mt-6 text-right text-sm text-slate-600">
                <p>{currentNotice?.publisherName}</p>
                <p>{currentNotice?.publishTime.slice(0, 10)}</p>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 发布公告弹窗 */}
      <Dialog open={showCreate} onOpenChange={(open) => { setShowCreate(open); if (!open) resetCreateForm(); }}>
        <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>发布公告</span>
              <button onClick={() => { setShowCreate(false); resetCreateForm(); }} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label className="text-xs text-slate-600">公告标题 <span className="text-red-500">*</span></Label>
              <Input
                className="mt-1 text-sm h-9"
                placeholder="请输入公告标题"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="text-xs text-slate-600">公告类型</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {NOTICE_TYPES.map((t) => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label className="text-xs text-slate-600">发布部门</Label>
                <Select value={formData.dept} onValueChange={(v) => setFormData({ ...formData, dept: v })}>
                  <SelectTrigger className="mt-1 h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">是否置顶</Label>
              <div className="mt-1 flex items-center gap-3">
                <label className="flex items-center gap-2 text-sm cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.top}
                    onChange={(e) => setFormData({ ...formData, top: e.target.checked })}
                    className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-slate-700">设为置顶公告</span>
                </label>
              </div>
            </div>

            <div>
              <Label className="text-xs text-slate-600">公告内容 <span className="text-red-500">*</span></Label>
              <Textarea
                className="mt-1 text-sm min-h-[180px]"
                placeholder="请输入公告正文内容..."
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => { setShowCreate(false); resetCreateForm(); }}>
              取消
            </Button>
            <Button size="sm" onClick={handleCreateSubmit}>
              <Send className="w-4 h-4 mr-1" />
              发布
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
