import { useState } from 'react';
import { ShieldCheck, Plus, Search, Download, Eye, Edit, Trash2, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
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
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';

const MOCK_CHECKS = [
  { id: 'QC001', title: '基础护理质量检查', type: '基础护理', dept: '心内科', date: '2024-01-15', checker: '质控李护士长', score: 92, status: 'passed', issues: 2 },
  { id: 'QC002', title: '消毒隔离检查', type: '院感防控', dept: '心内科', date: '2024-01-14', checker: '质控李护士长', score: 88, status: 'pending', issues: 5 },
  { id: 'QC003', title: '急救物品检查', type: '急救管理', dept: '心内科', date: '2024-01-13', checker: '质控李护士长', score: 95, status: 'passed', issues: 1 },
  { id: 'QC004', title: '护理文书质量', type: '文书质量', dept: '心内科', date: '2024-01-12', checker: '质控王主任', score: 85, status: 'failed', issues: 8 },
  { id: 'QC005', title: '病房管理检查', type: '病房管理', dept: '心内科', date: '2024-01-11', checker: '质控李护士长', score: 90, status: 'passed', issues: 3 },
  { id: 'QC006', title: '分级护理落实', type: '基础护理', dept: '心内科', date: '2024-01-10', checker: '质控王主任', score: 87, status: 'pending', issues: 4 },
  { id: 'QC007', title: '压疮护理检查', type: '专科护理', dept: '心内科', date: '2024-01-09', checker: '质控李护士长', score: 93, status: 'passed', issues: 2 },
];

export default function NisQualityPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [checks, setChecks] = useState(MOCK_CHECKS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_CHECKS[0] | null>(null);

  const filtered = checks.filter((c) => {
    const matchKw = c.title.includes(search) || c.id.includes(search);
    const matchType = typeFilter === 'all' || c.type === typeFilter;
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    return matchKw && matchType && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      passed: { label: '合格', className: 'bg-emerald-100 text-emerald-700' },
      pending: { label: '整改中', className: 'bg-amber-100 text-amber-700' },
      failed: { label: '不合格', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 font-medium';
    if (score >= 80) return 'text-amber-600';
    return 'text-red-600 font-medium';
  };

  const handleAdd = () => {
    toast.success('打开新增质控检查单');
  };

  const handleView = (c: typeof MOCK_CHECKS[0]) => {
    toast.info(`查看质控检查单：${c.title}`);
  };

  const handleEdit = (c: typeof MOCK_CHECKS[0]) => {
    toast.success(`编辑质控检查单：${c.title}`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setChecks((prev) => prev.filter((c) => c.id !== deleteTarget.id));
      toast.success(`已删除检查单 ${deleteTarget.title}`);
      setDeleteTarget(null);
    }
  };

  const handleExport = () => {
    toast.success('质控检查记录已导出');
  };

  const handleRectify = (c: typeof MOCK_CHECKS[0]) => {
    toast.success(`已提交 ${c.title} 的整改通知`);
  };

  const stats = {
    total: checks.length,
    passed: checks.filter((c) => c.status === 'passed').length,
    pending: checks.filter((c) => c.status === 'pending').length,
    failed: checks.filter((c) => c.status === 'failed').length,
    avgScore: Math.round(checks.reduce((s, c) => s + c.score, 0) / checks.length),
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">护理质控管理</h1>
            <p className="text-sm text-slate-500">质量检查 · 问题整改 · 持续改进</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增检查
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-slate-800">{stats.total}</div>
                <div className="text-xs text-slate-500">检查总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-emerald-600">{stats.passed}</div>
                <div className="text-xs text-slate-500">合格</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center">
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-amber-600">{stats.pending}</div>
                <div className="text-xs text-slate-500">整改中</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center">
                <AlertTriangle className="w-4 h-4 text-red-600" />
              </div>
              <div>
                <div className="text-xl font-bold text-red-600">{stats.failed}</div>
                <div className="text-xs text-slate-500">不合格</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <div className={`text-xl font-bold ${getScoreColor(stats.avgScore)}`}>{stats.avgScore}分</div>
                <div className="text-xs text-slate-500">平均得分</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索检查项目/编号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm">
              <SelectValue placeholder="检查类型" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              <SelectItem value="基础护理">基础护理</SelectItem>
              <SelectItem value="院感防控">院感防控</SelectItem>
              <SelectItem value="急救管理">急救管理</SelectItem>
              <SelectItem value="文书质量">文书质量</SelectItem>
              <SelectItem value="病房管理">病房管理</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-24 h-9 text-sm">
              <SelectValue placeholder="状态" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="passed">合格</SelectItem>
              <SelectItem value="pending">整改中</SelectItem>
              <SelectItem value="failed">不合格</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            质控检查记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>检查编号</TableHead>
                <TableHead>检查项目</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>检查日期</TableHead>
                <TableHead>检查人</TableHead>
                <TableHead>得分</TableHead>
                <TableHead>问题数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((c) => (
                <TableRow key={c.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{c.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{c.title}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{c.type}</Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-600">{c.dept}</TableCell>
                  <TableCell className="text-sm text-slate-500">{c.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{c.checker}</TableCell>
                  <TableCell className={getScoreColor(c.score)}>{c.score}分</TableCell>
                  <TableCell className="text-sm text-slate-700">{c.issues}项</TableCell>
                  <TableCell>{getStatusBadge(c.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(c)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      {c.status === 'pending' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-amber-600" onClick={() => handleRectify(c)}>
                          整改
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(c)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(c)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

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
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
