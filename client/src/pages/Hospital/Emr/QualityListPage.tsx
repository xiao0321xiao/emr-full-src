import { useState } from 'react';
import { toast } from 'sonner';
import { Eye, Printer, CheckCircle, Undo2, Pencil, Trash2, Send, Download, X, Save, Image as ImageIcon } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Badge } from '@client/src/components/ui/badge';
import { Button } from '@client/src/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogTrigger,
  DialogClose,
} from '@client/src/components/ui/dialog';
import { Textarea } from '@client/src/components/ui/textarea';
import { Label } from '@client/src/components/ui/label';
import { Input } from '@client/src/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface QualityRecord {
  id: string;
  patientName: string;
  department: string;
  score: number;
  doctor: string;
  time: string;
  status: '已完成' | '待复核' | '质控中' | '已退回';
  content?: string;
  issues?: string;
  suggestions?: string;
}

const INITIAL_DATA: QualityRecord[] = [];

const statusVariant: Record<QualityRecord['status'], 'default' | 'secondary' | 'outline' | 'destructive'> = {
  '已完成': 'default',
  '待复核': 'secondary',
  '质控中': 'outline',
  '已退回': 'destructive',
};

function scoreColor(score: number): string {
  if (score >= 90) return 'text-emerald-600 font-semibold';
  if (score >= 80) return 'text-blue-600 font-semibold';
  return 'text-amber-600 font-semibold';
}

export default function QualityListPage() {
  const [records, setRecords] = useState<QualityRecord[]>(INITIAL_DATA);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [currentRejectId, setCurrentRejectId] = useState<string | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [currentDeleteId, setCurrentDeleteId] = useState<string | null>(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [currentViewId, setCurrentViewId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [currentEditId, setCurrentEditId] = useState<string | null>(null);
  const [editScore, setEditScore] = useState(0);
  const [editContent, setEditContent] = useState('');
  const [editIssues, setEditIssues] = useState('');
  const [editSuggestions, setEditSuggestions] = useState('');

  const handleApprove = (id: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: '已完成' as const } : r))
    );
    toast.success('质控审核已通过');
  };

  const handleSubmitReview = (id: string) => {
    setRecords((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: '质控中' as const } : r))
    );
    toast.success('已提交质控审核');
  };

  const handleReject = () => {
    if (!currentRejectId || !rejectReason.trim()) {
      toast.error('请填写退回原因');
      return;
    }
    setRecords((prev) =>
      prev.map((r) => (r.id === currentRejectId ? { ...r, status: '已退回' as const } : r))
    );
    toast.success(`已退回，原因：${rejectReason}`);
    setRejectOpen(false);
    setRejectReason('');
    setCurrentRejectId(null);
  };

  const openRejectDialog = (id: string) => {
    setCurrentRejectId(id);
    setRejectReason('');
    setRejectOpen(true);
  };

  const handlePrint = (id: string) => {
    toast.info('正在准备打印...');
    setTimeout(() => {
      window.print();
    }, 300);
  };

  const handleExportImage = () => {
    const node = document.querySelector('[data-print-content]');
    if (node instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(node, { fileName: '质控记录' }).catch(() => {});
      }).catch(() => {});
      return;
    }
    const fallback = document.querySelector('main > div > .space-y-4 > div:nth-child(2), .print-content');
    if (fallback instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(fallback, { fileName: '质控记录' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleDownload = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    const lines: string[] = [];
    lines.push('病历质控评分报告');
    lines.push('='.repeat(50));
    lines.push('');
    lines.push(`病历号：${record.id}`);
    lines.push(`患者姓名：${record.patientName}`);
    lines.push(`科室：${record.department}`);
    lines.push(`质控分数：${record.score} 分`);
    lines.push(`质控医师：${record.doctor}`);
    lines.push(`质控时间：${record.time}`);
    lines.push(`状态：${record.status}`);
    lines.push('');
    lines.push('【质控内容】');
    lines.push(record.content || '（无）');
    lines.push('');
    lines.push('【存在问题】');
    lines.push(record.issues || '（无）');
    lines.push('');
    lines.push('【改进建议】');
    lines.push(record.suggestions || '（无）');
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `质控报告_${record.patientName}_${record.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('质控报告已下载');
  };

  const handleView = (id: string) => {
    setCurrentViewId(id);
    setViewOpen(true);
  };

  const handleEdit = (id: string) => {
    const record = records.find((r) => r.id === id);
    if (!record) return;
    setCurrentEditId(id);
    setEditScore(record.score);
    setEditContent(record.content || '');
    setEditIssues(record.issues || '');
    setEditSuggestions(record.suggestions || '');
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!currentEditId) return;
    setRecords((prev) =>
      prev.map((r) =>
        r.id === currentEditId
          ? { ...r, score: editScore, content: editContent, issues: editIssues, suggestions: editSuggestions }
          : r
      )
    );
    setEditOpen(false);
    setCurrentEditId(null);
    toast.success('质控评分已保存');
  };

  const currentViewRecord = records.find((r) => r.id === currentViewId);

  const openDeleteDialog = (id: string) => {
    setCurrentDeleteId(id);
    setDeleteOpen(true);
  };

  const handleDelete = () => {
    if (!currentDeleteId) return;
    setRecords((prev) => prev.filter((r) => r.id !== currentDeleteId));
    toast.success('记录已删除');
    setDeleteOpen(false);
    setCurrentDeleteId(null);
  };

  return (
    <div className="space-y-4">
       <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 md:gap-0">
         <h2 className="text-xl font-bold text-slate-800">病历质控评分</h2>
       </div>

      <Card className="print:hidden">
        <CardHeader className="pb-2">
          <CardTitle className="text-base">质控评分列表</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>病历号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>评分</TableHead>
                <TableHead>质控医师</TableHead>
                <TableHead>质控时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((row: QualityRecord) => (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-sm">{row.id}</TableCell>
                  <TableCell>{row.patientName}</TableCell>
                  <TableCell>{row.department}</TableCell>
                  <TableCell className={scoreColor(row.score)}>{row.score} 分</TableCell>
                  <TableCell>{row.doctor}</TableCell>
                  <TableCell className="text-slate-500 text-sm">{row.time}</TableCell>
                  <TableCell>
                    <Badge variant={statusVariant[row.status]}>{row.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1 flex-wrap">
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                        onClick={() => handleView(row.id)}
                      >
                        <Eye className="w-3.5 h-3.5 mr-1" />
                        查看
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                        onClick={() => handleApprove(row.id)}
                        disabled={row.status === '已完成'}
                      >
                        <CheckCircle className="w-3.5 h-3.5 mr-1" />
                        通过
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        onClick={() => openRejectDialog(row.id)}
                      >
                        <Undo2 className="w-3.5 h-3.5 mr-1" />
                        退回
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-slate-600 hover:text-slate-700 hover:bg-slate-50"
                        onClick={() => handlePrint(row.id)}
                      >
                        <Printer className="w-3.5 h-3.5 mr-1" />
                        打印
                      </Button>
                       <Button
                         size="sm"
                         variant="ghost"
                         className="h-7 px-2 text-xs text-indigo-600 hover:text-indigo-700 hover:bg-indigo-50"
                         onClick={() => handleEdit(row.id)}
                       >
                         <Pencil className="w-3.5 h-3.5 mr-1" />
                         编辑
                       </Button>
                       <Button
                         size="sm"
                         variant="ghost"
                         className="h-7 px-2 text-xs text-slate-500 hover:text-slate-700 hover:bg-slate-100"
                         onClick={() => handleDownload(row.id)}
                       >
                         <Download className="w-3.5 h-3.5 mr-1" />
                         下载
                       </Button>
                       {(row.status === '待复核' || row.status === '已退回') && (
                         <Button
                           size="sm"
                           variant="ghost"
                           className="h-7 px-2 text-xs text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                           onClick={() => handleSubmitReview(row.id)}
                         >
                           <Send className="w-3.5 h-3.5 mr-1" />
                           提交质控
                         </Button>
                       )}
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 px-2 text-xs text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={() => openDeleteDialog(row.id)}
                      >
                        <Trash2 className="w-3.5 h-3.5 mr-1" />
                        删除
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      {/* 查看详情 Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>质控报告详情</DialogTitle>
          </DialogHeader>
          {currentViewRecord && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm bg-slate-50 p-3 rounded-lg">
                <div><span className="text-slate-400">病历号：</span><span className="font-mono">{currentViewRecord.id}</span></div>
                <div><span className="text-slate-400">患者姓名：</span><span className="font-medium text-slate-800">{currentViewRecord.patientName}</span></div>
                <div><span className="text-slate-400">科室：</span>{currentViewRecord.department}</div>
                <div><span className="text-slate-400">质控医师：</span>{currentViewRecord.doctor}</div>
                <div><span className="text-slate-400">质控时间：</span>{currentViewRecord.time}</div>
                <div><span className="text-slate-400">状态：</span><Badge variant={statusVariant[currentViewRecord.status]}>{currentViewRecord.status}</Badge></div>
              </div>
              <div className="text-center py-2">
                <div className="text-slate-400 text-sm">质控评分</div>
                <div className={`text-4xl font-bold ${scoreColor(currentViewRecord.score)}`}>{currentViewRecord.score}<span className="text-lg"> 分</span></div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">质控内容</h4>
                <p className="text-sm text-slate-600 bg-white border border-slate-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.content || '（无）'}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">存在问题</h4>
                <p className="text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.issues || '（无）'}</p>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-slate-700 mb-1">改进建议</h4>
                <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded p-3 whitespace-pre-wrap">{currentViewRecord.suggestions || '（无）'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => { handlePrint(currentViewRecord.id ?? ''); }}>
              <Printer className="w-4 h-4 mr-1" />
              打印
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon className="w-4 h-4 mr-1" />
              导出图片
            </Button>
            <Button variant="outline" onClick={() => { handleDownload(currentViewRecord.id ?? ''); }}>
              <Download className="w-4 h-4 mr-1" />
              下载
            </Button>
            <Button variant="default" onClick={() => setViewOpen(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 编辑 Dialog */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>编辑质控评分</DialogTitle>
            <DialogDescription>修改质控评分及相关内容</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label htmlFor="edit-score">质控分数</Label>
              <Input id="edit-score" type="number" value={editScore} onChange={(e) => setEditScore(Number(e.target.value))} min={0} max={100} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-content">质控内容</Label>
              <Textarea id="edit-content" value={editContent} onChange={(e) => setEditContent(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-issues">存在问题</Label>
              <Textarea id="edit-issues" value={editIssues} onChange={(e) => setEditIssues(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="edit-suggestions">改进建议</Label>
              <Textarea id="edit-suggestions" value={editSuggestions} onChange={(e) => setEditSuggestions(e.target.value)} className="min-h-[80px] text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setEditOpen(false); setCurrentEditId(null); }}>
              <X className="w-4 h-4 mr-1" />
              取消
            </Button>
            <Button variant="default" onClick={handleSaveEdit}>
              <Save className="w-4 h-4 mr-1" />
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 退回原因 Dialog */}
      <Dialog open={rejectOpen} onOpenChange={setRejectOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>退回质控</DialogTitle>
            <DialogDescription>请填写退回原因，以便医师整改。</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <Textarea
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
              placeholder="请输入退回原因..."
              className="min-h-[120px] text-sm"
            />
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="default" size="sm" onClick={handleReject}>
              确认退回
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认 Dialog */}
      <Dialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>确定要删除这条质控记录吗？此操作不可撤销。</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline" size="sm">取消</Button>
            </DialogClose>
            <Button variant="destructive" size="sm" onClick={handleDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
