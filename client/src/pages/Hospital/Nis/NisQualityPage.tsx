import { useState, useEffect } from 'react';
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
  Printer,
  Image as ImageIcon,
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
import nailongEmblem from '@client/src/assets/hospital/nailong-emblem.png';
import { getSignatureByName } from '@client/src/utils/signature-utils';
import { useHospitalName } from '@client/src/hooks/useHospitalName';
import { DEFAULT_HOSPITAL_EN } from '@client/src/utils/print-header';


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

const HOSPITAL_NAME = '奶龙国奶蛙市第一人民医院';
const HOSPITAL_EN = DEFAULT_HOSPITAL_EN;

const INITIAL_QUALITY: QualityItem[] = [];
const NIS_QC_STORAGE_KEY = 'nis_quality_items_v1';

function readStoredQuality(): QualityItem[] {
  try {
    const raw = localStorage.getItem(NIS_QC_STORAGE_KEY);
    if (!raw) return INITIAL_QUALITY;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QualityItem[]) : INITIAL_QUALITY;
  } catch {
    return INITIAL_QUALITY;
  }
}

const EMPTY_NEW_CHECK = {
  title: '',
  category: '基础护理',
  department: '',
  checker: '',
  checkDate: new Date().toISOString().slice(0, 10),
  score: '100',
  issues: '0',
};

export default function NisQualityPage() {
  const { hospitalName, hospitalEnName } = useHospitalName();
  const [viewMode, setViewMode] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [items, setItems] = useState<QualityItem[]>(readStoredQuality);
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({ ...EMPTY_NEW_CHECK });

  useEffect(() => {
    try {
      localStorage.setItem(NIS_QC_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // 忽略存储失败（隐私模式/超额）
    }
  }, [items]);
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
    setNewForm({ ...EMPTY_NEW_CHECK });
    setNewOpen(true);
  };

  const confirmNewCheck = () => {
    if (!newForm.title.trim()) {
      toast.error('请填写检查标题');
      return;
    }
    if (!newForm.department.trim()) {
      toast.error('请填写检查科室');
      return;
    }
    const newItem: QualityItem = {
      id: `QC${Date.now().toString().slice(-8)}`,
      title: newForm.title.trim(),
      category: newForm.category,
      department: newForm.department.trim(),
      checker: newForm.checker.trim() || '未署名',
      checkDate: newForm.checkDate || new Date().toISOString().slice(0, 10),
      status: 'pending',
      score: parseInt(newForm.score, 10) || 0,
      issues: parseInt(newForm.issues, 10) || 0,
    };
    setItems((prev) => [newItem, ...prev]);
    setNewOpen(false);
    toast.success(`已新建质控检查：${newItem.title}`);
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
          <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-200">
            <Button variant="outline" size="sm" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            <Button variant="outline" size="sm" onClick={handlePrint}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" size="sm" onClick={() => setViewMode(true)}>
              <Eye className="w-4 h-4 mr-1" />
              查看
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* A4 预览全屏覆盖 */}
      {viewMode && viewItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 flex items-center justify-center p-6">
          <div className="relative w-full max-w-4xl h-full flex flex-col">
            <div className="flex items-center justify-between mb-3 text-white">
              <span className="text-sm">A4 文档预览</span>
              <Button
                size="sm"
                variant="outline"
                className="bg-white/10 text-white border-white/30 hover:bg-white/20"
                onClick={() => setViewMode(false)}
              >
                <X className="w-4 h-4 mr-1" /> 关闭
              </Button>
            </div>
            <div className="flex-1 bg-white rounded-lg overflow-hidden shadow-2xl">
              <iframe
                title="A4 预览"
                srcDoc={buildPrintHtml()}
                className="w-full h-full border-0"
                style={{ minHeight: '70vh' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* 新建质控检查弹窗 */}
      <Dialog open={newOpen} onOpenChange={setNewOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新建质控检查</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">检查标题 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                placeholder="如 病区护理文书书写质控"
                value={newForm.title}
                onChange={(e) => setNewForm({ ...newForm, title: e.target.value })}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">检查类别</Label>
                <Select value={newForm.category} onValueChange={(v) => setNewForm({ ...newForm, category: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {['基础护理', '专科护理', '护理文书', '院感防控', '急救管理', '病区管理'].map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检查日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={newForm.checkDate}
                  onChange={(e) => setNewForm({ ...newForm, checkDate: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检查科室 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="如 心内科病区"
                  value={newForm.department}
                  onChange={(e) => setNewForm({ ...newForm, department: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">检查人</Label>
                <Input
                  className="h-9 text-sm"
                  placeholder="检查人姓名"
                  value={newForm.checker}
                  onChange={(e) => setNewForm({ ...newForm, checker: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">初始得分</Label>
                <Input
                  className="h-9 text-sm"
                  value={newForm.score}
                  onChange={(e) => setNewForm({ ...newForm, score: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">问题数</Label>
                <Input
                  className="h-9 text-sm"
                  value={newForm.issues}
                  onChange={(e) => setNewForm({ ...newForm, issues: e.target.value })}
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setNewOpen(false)}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button onClick={confirmNewCheck}>
              <Save className="w-4 h-4 mr-1" />
              创建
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
                  className="text-sm mt-1 min-h-[6rem]"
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

  function escapeHtml(str: string): string {
    return str.replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function buildPrintHtml(): string {
    if (!viewItem) return '';
    const hName = hospitalName || HOSPITAL_NAME;
    const hEn = hospitalEnName || HOSPITAL_EN;
    const emblemUrl =
      typeof window !== 'undefined'
        ? new URL(nailongEmblem, window.location.href).href
        : nailongEmblem;

    const title = escapeHtml(viewItem.title || '—');
    const category = escapeHtml(viewItem.category || '—');
    const department = escapeHtml(viewItem.department || '—');
    const checker = escapeHtml(viewItem.checker || '—');
    const checkDate = escapeHtml(viewItem.checkDate || '—');
    const score = viewItem.score;
    const issues = viewItem.issues;
    const statusMap: Record<string, string> = {
      pending: '待检查',
      passed: '合格',
      failed: '不合格',
      rectifying: '整改中',
    };
    const statusLabel = statusMap[viewItem.status] || viewItem.status;

    const conclusion =
      viewItem.status === 'passed'
        ? '本次护理质量检查合格，各项指标符合标准要求。'
        : viewItem.status === 'failed'
          ? `本次检查发现 ${issues} 项问题，需进行整改。`
          : viewItem.status === 'rectifying'
            ? '检查存在问题，目前正在整改中。'
            : '待检查完成后出具结论。';

    const checkerSig = getSignatureByName(viewItem.checker || '', 'nurse');

    // 构造检查项明细行（根据得分和问题数生成示意性检查项）
    const checkItemsHtml = Array.from({ length: Math.max(5, issues + 2) })
      .map((_, i: number) => {
        const itemNames = [
          '基础护理质量',
          '专科护理质量',
          '护理安全管理',
          '消毒隔离规范',
          '护理文书质量',
          '急救物品管理',
          '药品管理规范',
          '患者安全目标',
        ];
        const name = itemNames[i] || `检查项目 ${i + 1}`;
        const isIssue = i < issues;
        const itemScore = isIssue ? Math.max(0, 85 - i * 3) : Math.min(100, 95 - i * 2);
        return `
          <tr>
            <td style="text-align:center;width:8%;">${i + 1}</td>
            <td style="text-align:left;width:40%;">${name}</td>
            <td style="text-align:center;width:15%;">${itemScore}分</td>
            <td style="text-align:center;width:12%;">${isIssue ? '存在问题' : '合格'}</td>
            <td style="text-align:left;width:25%;">${isIssue ? '需按规范整改' : '符合要求'}</td>
          </tr>
        `;
      })
      .join('');

    return `
<!DOCTYPE html>
<html><head><meta charset="utf-8">
<title>护理质量检查记录</title>
<style>
  @page { size: A4 portrait; margin: 20mm 18mm; }
  body { font-family: "SimSun", "宋体", "SimHei", Georgia, serif; font-size: 14px; line-height: 1.8; color: #1a202c; margin: 0; padding: 0; width: 210mm; box-sizing: border-box; }
  .a4-page { width: 210mm; min-height: 297mm; padding: 20mm 18mm; box-sizing: border-box; page-break-after: always; }
  .print-header { display: flex; align-items: center; justify-content: space-between; padding-bottom: 12px; margin-bottom: 16px; border-bottom: 2px solid #334155; }
  .print-logo-wrap { display: flex; align-items: center; gap: 12px; }
  .print-logo { width: 48px; height: 48px; border-radius: 50%; object-fit: cover; }
  .print-hospital-name { font-size: 22px; font-weight: bold; color: #1a365d; line-height: 1.2; text-align: justify; text-align-last: justify; width: 100%; display: block; letter-spacing: 2px; }
  .print-hospital-en { font-size: 10px; color: #64748b; letter-spacing: 0.08em; margin-top: 2px; font-family: "Palatino", "Palatino Linotype", Georgia, "Times New Roman", serif; font-style: italic; text-align: justify; text-align-last: justify; width: 100%; display: block; }
  .print-header-right { text-align: right; font-size: 12px; color: #475569; line-height: 1.8; }
  .print-title { text-align: center; font-size: 20px; font-weight: bold; color: #1e293b; margin: 4px 0 20px 0; letter-spacing: 0.2em; }
  .print-meta { display: flex; justify-content: space-between; font-size: 13px; color: #475569; margin-bottom: 16px; }
  .print-section { margin-bottom: 20px; }
  .print-section-title { font-size: 15px; font-weight: bold; color: #1e293b; margin-bottom: 8px; padding-left: 8px; border-left: 4px solid #059669; }
  /* ===== 统一 print-* 类体系 ===== */
  .print-label-row { display: flex; align-items: baseline; gap: 4px; flex-wrap: nowrap; }
  .print-label { white-space: nowrap; color: #1a202c; flex-shrink: 0; display: inline-flex; align-items: baseline; text-align: right; }
  .print-value { flex: 1; min-width: 0; line-height: 1.5; word-break: break-word; }
  .print-value-underline { border-bottom: 1px solid #94a3b8; padding: 0 4px 2px 4px; min-height: 1.5em; display: inline-block; width: 100%; box-sizing: border-box; }
  .print-input { border: 1px solid #1a202c; background: transparent; padding: 6px 8px; font-size: 10.5pt; line-height: 1.5; border-radius: 0; box-sizing: border-box; width: 100%; vertical-align: middle; color: #1a202c; outline: none; }
  .print-table { width: 100%; border-collapse: collapse; table-layout: fixed; font-size: 10.5pt; line-height: 1.5; color: #1a202c; }
  .print-table th, .print-table td { border: 1px solid #1a202c; padding: 6px 8px; vertical-align: middle; text-align: left; word-break: break-word; box-sizing: border-box; }
  .print-table th { font-weight: normal; background: transparent; text-align: right; white-space: nowrap; padding-right: 8px; }
  .print-table th.label-cell { width: 80px; text-align: right; }
  /* 列表型数据表格：表头居中加粗 */
  .print-table.data-table thead th { text-align: center; font-weight: 600; background: #f1f5f9; }
  .print-table.data-table td { text-align: center; }
  .print-score-box { display: flex; align-items: center; justify-content: space-around; padding: 16px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 4px; margin-bottom: 16px; }
  .print-score-item { text-align: center; }
  .print-score-value { font-size: 28px; font-weight: bold; color: #059669; line-height: 1.2; }
  .print-score-label { font-size: 13px; color: #475569; margin-top: 4px; }
  /* 签名区：打印体在左 + 签名图在右 */
  .print-sign-area { display: flex; justify-content: space-around; align-items: flex-end; margin-top: 40px; padding-top: 16px; border-top: 1px solid #e2e8f0; }
  .print-sign-item { text-align: center; font-size: 13px; color: #475569; min-width: 120px; }
  .print-sign-line { width: 120px; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; }
  .print-sign-img { max-height: 28px; max-width: 140px; width: auto; height: auto; object-fit: contain; background: transparent; display: inline-block; }
  .print-sign-name-row { display: flex; align-items: center; justify-content: space-between; height: 32px; border-bottom: 1px solid #94a3b8; margin: 4px auto 0; width: 150px; padding: 0 4px; }
  .print-sign-name { font-size: 14px; color: #1a202c; font-family: "SimSun", "宋体", serif; }
  .a4-page:last-child { page-break-after: auto; }
  table { page-break-inside: auto; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  .print-section, .print-score-box, .print-sign-area { page-break-inside: avoid; }
  body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  img { max-width: 100%; }
</style></head><body>
  <div class="a4-page">
    <div class="print-header">
      <div class="print-logo-wrap">
        <img src="${emblemUrl}" class="print-logo" alt="院徽" />
        <div>
          <div class="print-hospital-name">${hName}</div>
          <div class="print-hospital-en">${hEn}</div>
        </div>
      </div>
      <div class="print-header-right">
        <div>检查日期：${checkDate}</div>
      </div>
    </div>
    <h1 class="print-title">护理质量检查记录</h1>
    <div class="print-meta">
      <div>检查类别：${category}</div>
      <div></div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查信息</div>
      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px 24px;">
        <div class="print-label-row">
          <span class="print-label">检查名称：</span>
          <span class="print-value print-value-underline">${title}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查科室：</span>
          <span class="print-value print-value-underline">${department}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查项目：</span>
          <span class="print-value print-value-underline">${category}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查人：</span>
          <span class="print-value print-value-underline">${checker}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查日期：</span>
          <span class="print-value print-value-underline">${checkDate}</span>
        </div>
        <div class="print-label-row">
          <span class="print-label">检查状态：</span>
          <span class="print-value print-value-underline">${statusLabel}</span>
        </div>
      </div>
    </div>
    <div class="print-score-box">
      <div class="print-score-item">
        <div class="print-score-value">${score}<span style="font-size:14px;font-weight:normal;">分</span></div>
        <div class="print-score-label">综合得分</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value">${issues}<span style="font-size:14px;font-weight:normal;">项</span></div>
        <div class="print-score-label">问题数量</div>
      </div>
      <div class="print-score-item">
        <div class="print-score-value" style="color:${viewItem.status === 'passed' ? '#059669' : viewItem.status === 'failed' ? '#dc2626' : '#d97706'};">${statusLabel}</div>
        <div class="print-score-label">检查结论</div>
      </div>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结果明细</div>
      <table class="print-table data-table">
        <thead>
          <tr>
            <th style="width:8%;">序号</th>
            <th style="width:40%;">检查项目</th>
            <th style="width:15%;">得分</th>
            <th style="width:12%;">结果</th>
            <th style="width:25%;">备注</th>
          </tr>
        </thead>
        <tbody>${checkItemsHtml}</tbody>
      </table>
    </div>
    <div class="print-section">
      <div class="print-section-title">检查结论与建议</div>
      <div class="print-input" style="text-indent:2em;line-height:2;">${conclusion}</div>
    </div>
    <div class="print-sign-area">
      <div class="print-sign-item">
        <div>检查人签名</div>
        <div class="print-sign-name-row">
          <span class="print-sign-name">${checker}</span>
          ${checkerSig ? `<img src="${checkerSig}" alt="签名" class="print-sign-img" />` : ''}
        </div>
      </div>
      <div class="print-sign-item">
        <div>护士长签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>科主任签名</div>
        <div class="print-sign-line"></div>
      </div>
      <div class="print-sign-item">
        <div>日　　期：</div>
        <div class="print-sign-line" style="font-size:12px;line-height:32px;">${checkDate}</div>
      </div>
    </div>
  </div>
</body></html>
    `;
  }

  function handlePrint(): void {
    if (!viewItem) {
      toast.error('请先选择质控记录');
      return;
    }
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('浏览器阻止了打印弹窗，请允许弹窗后重试');
      return;
    }
    printWindow.document.write(buildPrintHtml());
    printWindow.document.close();
    printWindow.onload = () => {
      setTimeout(() => {
        printWindow.print();
      }, 200);
    };
  }

  function handleExportImage(): void {
    if (!viewItem) {
      toast.error('请先选择质控记录');
      return;
    }
    const html = buildPrintHtml();
    const iframe = document.createElement('iframe');
    iframe.style.cssText =
      'position:fixed;left:-9999px;top:0;width:794px;min-height:1123px;z-index:-1;';
    document.body.appendChild(iframe);

    const doc = iframe.contentDocument;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }
    doc.open();
    doc.write(html);
    doc.close();

    const doExport = (): void => {
      if (!iframe.contentDocument || !iframe.contentDocument.body) return;
      const body = iframe.contentDocument.body;
      import('@client/src/utils/export-a4-image')
        .then(({ exportA4PagedImages }) => {
          return exportA4PagedImages(body, { fileName: '护理质量检查记录' });
        })
        .then(() => {
          document.body.removeChild(iframe);
        })
        .catch(() => {
          document.body.removeChild(iframe);
        });
    };

    iframe.onload = () => {
      setTimeout(doExport, 300);
    };
    setTimeout(() => {
      if (iframe.contentDocument?.body) doExport();
    }, 1000);
  }
}
