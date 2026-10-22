import { useState } from 'react';
import {
  ShieldCheck,
  Search,
  Download,
  Calendar,
  Eye,
  Edit,
  Trash2,
  AlertTriangle,
  CheckCircle,
  Clock,
  XCircle,
  FileCheck,
  Plus,
  X,
  Save,
  ClipboardList,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';

interface QualityItem {
  id: string;
  title: string;
  category: string;
  department: string;
  checker: string;
  checkDate: string;
  status: 'pending' | 'passed' | 'failed' | 'rectifying';
  score: number;
  issues: number;
}

const INITIAL_QUALITY: QualityItem[] = [];

export default function NisQualityPage() {
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<QualityItem[]>(INITIAL_QUALITY);
  const [viewItem, setViewItem] = useState<QualityItem | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<QualityItem | null>(null);
  const [editScore, setEditScore] = useState('');
  const [editIssues, setEditIssues] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<QualityItem | null>(null);
  const [rectifyOpen, setRectifyOpen] = useState(false);
  const [rectifyItem, setRectifyItem] = useState<QualityItem | null>(null);
  const [rectifyNote, setRectifyNote] = useState('');

  const filtered = items.filter((item) => {
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    const matchKw = item.title.includes(search) || item.checker.includes(search);
    return matchStatus && matchCategory && matchKw;
  });

  const pendingCount = items.filter((i) => i.status === 'pending').length;
  const passedCount = items.filter((i) => i.status === 'passed').length;
  const failedCount = items.filter((i) => i.status === 'failed').length;
  const rectifyingCount = items.filter((i) => i.status === 'rectifying').length;
  const avgScore =
    items.length > 0
      ? Math.round(items.reduce((sum, i) => sum + i.score, 0) / items.length)
      : 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'passed':
        return <Badge className="text-xs bg-emerald-500">合格</Badge>;
      case 'failed':
        return <Badge variant="destructive" className="text-xs">不合格</Badge>;
      case 'pending':
        return <Badge variant="outline" className="text-xs text-blue-600 border-blue-300">待检查</Badge>;
      case 'rectifying':
        return <Badge className="text-xs bg-amber-500">整改中</Badge>;
      default:
        return null;
    }
  };

  const handleView = (item: QualityItem) => {
    setViewItem(item);
    setViewOpen(true);
  };

  const handleEdit = (item: QualityItem) => {
    setEditingItem(item);
    setEditScore(String(item.score));
    setEditIssues(String(item.issues));
    setEditOpen(true);
  };

  const confirmEdit = () => {
    if (!editingItem) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === editingItem.id
          ? {
              ...i,
              score: parseInt(editScore, 10) || i.score,
              issues: parseInt(editIssues, 10) || i.issues,
            }
          : i
      )
    );
    toast.success('质控记录已更新');
    setEditOpen(false);
    setEditingItem(null);
  };

  const confirmDelete = () => {
    if (!deleteTarget) return;
    setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
    toast.success(`已删除质控检查：${deleteTarget.title}`);
    setDeleteTarget(null);
  };

  const handleRectify = (item: QualityItem) => {
    setRectifyItem(item);
    setRectifyNote('');
    setRectifyOpen(true);
  };

  const confirmRectify = () => {
    if (!rectifyItem) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === rectifyItem.id ? { ...i, status: 'rectifying' } : i
      )
    );
    toast.success('已提交整改申请');
    setRectifyOpen(false);
    setRectifyItem(null);
  };

  const handleExport = () => {
    const headers = ['检查标题', '类别', '科室', '检查人', '检查日期', '状态', '得分', '问题数'];
    const statusMap: Record<string, string> = {
      pending: '待检查',
      passed: '合格',
      failed: '不合格',
      rectifying: '整改中',
    };
    const rows = filtered.map((item) => [
      item.title,
      item.category,
      item.department,
      item.checker,
      item.checkDate,
      statusMap[item.status] || item.status,
      String(item.score),
      String(item.issues),
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `质控检查记录_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('质控记录已导出');
  };

  const handleNewCheck = () => {
    toast.info('新建质控检查功能开发中');
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">护理质控管理</h1>
            <p className="text-sm text-slate-500">质量检查 · 整改跟踪 · 考核评分</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleNewCheck}>
            <Plus className="w-4 h-4 mr-1" /> 新建检查
          </Button>
        </div>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-slate-800">{items.length}</div>
              <div className="text-sm text-slate-500">检查总数</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <ClipboardList className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-blue-600">{pendingCount}</div>
              <div className="text-sm text-slate-500">待检查</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 text-blue-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-emerald-600">{passedCount}</div>
              <div className="text-sm text-slate-500">合格</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <CheckCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-red-600">{failedCount}</div>
              <div className="text-sm text-slate-500">不合格</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 text-red-600 flex items-center justify-center">
              <XCircle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <div className="text-2xl font-bold text-amber-600">{rectifyingCount}</div>
              <div className="text-sm text-slate-500">整改中</div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索检查名称/检查人"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue placeholder="检查类别" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              <SelectItem value="基础护理">基础护理</SelectItem>
              <SelectItem value="专科护理">专科护理</SelectItem>
              <SelectItem value="护理安全">护理安全</SelectItem>
              <SelectItem value="消毒隔离">消毒隔离</SelectItem>
              <SelectItem value="文书质量">文书质量</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待检查</SelectItem>
              <SelectItem value="passed">合格</SelectItem>
              <SelectItem value="failed">不合格</SelectItem>
              <SelectItem value="rectifying">整改中</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center gap-2 text-sm text-slate-500 ml-auto">
            <Calendar className="w-4 h-4" />
            <span>平均得分：</span>
            <span className="font-bold text-slate-700">{avgScore}分</span>
          </div>
        </CardContent>
      </Card>

      {/* 质控列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            质控检查记录
            <Badge variant="secondary" className="text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>检查名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>检查人</TableHead>
                <TableHead>检查日期</TableHead>
                <TableHead>得分</TableHead>
                <TableHead>问题数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                    <FileCheck className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    暂无质控检查记录
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((item) => (
                  <TableRow key={item.id} className="hover:bg-slate-50">
                    <TableCell className="text-sm font-medium text-slate-800">{item.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="text-xs">{item.category}</Badge>
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{item.department}</TableCell>
                    <TableCell className="text-sm text-slate-600">{item.checker}</TableCell>
                    <TableCell className="text-sm text-slate-600">{item.checkDate}</TableCell>
                    <TableCell className={`text-sm font-medium ${item.score >= 90 ? 'text-emerald-600' : item.score >= 80 ? 'text-blue-600' : 'text-red-600'}`}>
                      {item.score}分
                    </TableCell>
                    <TableCell className="text-sm text-slate-600">{item.issues}项</TableCell>
                    <TableCell>{getStatusBadge(item.status)}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleView(item)}
                          aria-label="查看"
                        >
                          <Eye size={14} className="text-blue-600" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => handleEdit(item)}
                          aria-label="编辑"
                        >
                          <Edit size={14} className="text-amber-600" />
                        </Button>
                        {item.status === 'failed' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-7 text-xs text-orange-600"
                            onClick={() => handleRectify(item)}
                          >
                            整改
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setDeleteTarget(item)}
                          aria-label="删除"
                        >
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 查看详情弹窗 */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>质控检查详情</DialogTitle>
          </DialogHeader>
          {viewItem && (
            <div className="space-y-3">
              <div className="bg-slate-50 rounded-lg p-3 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">检查名称</span>
                  <span className="font-medium text-slate-800">{viewItem.title}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">类别</span>
                  <Badge variant="outline" className="text-xs">{viewItem.category}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">科室</span>
                  <span className="text-slate-700">{viewItem.department}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">检查人</span>
                  <span className="text-slate-700">{viewItem.checker}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">检查日期</span>
                  <span className="text-slate-700">{viewItem.checkDate}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">得分</span>
                  <span className={`font-bold ${viewItem.score >= 90 ? 'text-emerald-600' : viewItem.score >= 80 ? 'text-blue-600' : 'text-red-600'}`}>
                    {viewItem.score}分
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">问题数</span>
                  <span className="text-slate-700">{viewItem.issues}项</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">状态</span>
                  {getStatusBadge(viewItem.status)}
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑弹窗 */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>编辑质控记录</DialogTitle>
          </DialogHeader>
          {editingItem && (
            <div className="space-y-3">
              <div className="text-sm text-slate-600 bg-slate-50 p-2 rounded">
                {editingItem.title}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-slate-400">得分</Label>
                  <Input
                    className="h-9 text-sm mt-1"
                    value={editScore}
                    onChange={(e) => setEditScore(e.target.value)}
                  />
                </div>
                <div>
                  <Label className="text-xs text-slate-400">问题数</Label>
                  <Input
                    className="h-9 text-sm mt-1"
                    value={editIssues}
                    onChange={(e) => setEditIssues(e.target.value)}
                  />
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmEdit}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 整改弹窗 */}
      <Dialog open={rectifyOpen} onOpenChange={setRectifyOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>申请整改</DialogTitle>
          </DialogHeader>
          {rectifyItem && (
            <div className="space-y-3">
              <div className="text-sm text-slate-600 bg-amber-50 p-3 rounded border border-amber-200">
                <div className="font-medium text-amber-700">{rectifyItem.title}</div>
                <div className="text-xs text-amber-600 mt-1">当前得分：{rectifyItem.score}分 / 问题：{rectifyItem.issues}项</div>
              </div>
              <div>
                <Label className="text-xs text-slate-400">整改说明</Label>
                <Textarea
                  className="h-24 text-sm resize-none mt-1"
                  placeholder="请填写整改说明..."
                  value={rectifyNote}
                  onChange={(e) => setRectifyNote(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setRectifyOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmRectify}>
              <AlertTriangle className="w-4 h-4 mr-1" />
              提交整改
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认弹窗 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除检查记录</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除检查单 <span className="font-medium text-slate-800">{deleteTarget?.title}</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              确认删除
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
