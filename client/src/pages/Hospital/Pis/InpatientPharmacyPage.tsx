import { useState } from 'react';
import { Pill, Search, Eye, Edit, Trash2, Download, Package, CheckCircle, Clock, Printer, FileText } from 'lucide-react';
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

const MOCK_WARDS = [
  { id: 'ZY001', ward: '内科一病区', wardNo: 'A101', date: '2024-01-15', drugs: 45, patients: 35, status: 'pending', dispatcher: '—' },
  { id: 'ZY002', ward: '内科二病区', wardNo: 'A102', date: '2024-01-15', drugs: 52, patients: 38, status: 'dispensing', dispatcher: '李药师' },
  { id: 'ZY003', ward: '外科一病区', wardNo: 'A201', date: '2024-01-15', drugs: 38, patients: 30, status: 'completed', dispatcher: '张药师' },
  { id: 'ZY004', ward: '外科二病区', wardNo: 'A202', date: '2024-01-15', drugs: 40, patients: 32, status: 'completed', dispatcher: '王药师' },
  { id: 'ZY005', ward: '儿科病区', wardNo: 'A301', date: '2024-01-15', drugs: 28, patients: 20, status: 'completed', dispatcher: '赵药师' },
  { id: 'ZY006', ward: '妇产科病区', wardNo: 'A302', date: '2024-01-15', drugs: 25, patients: 22, status: 'pending', dispatcher: '—' },
  { id: 'ZY007', ward: 'ICU病区', wardNo: 'ICU', date: '2024-01-15', drugs: 60, patients: 8, status: 'dispensing', dispatcher: '钱药师' },
  { id: 'ZY008', ward: '心内科病区', wardNo: 'B101', date: '2024-01-15', drugs: 48, patients: 36, status: 'completed', dispatcher: '孙药师' },
];

export default function InpatientPharmacyPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [wards, setWards] = useState(MOCK_WARDS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_WARDS[0] | null>(null);

  const filtered = wards.filter((w) => {
    const matchKw = w.ward.includes(search) || w.wardNo.includes(search);
    const matchStatus = statusFilter === 'all' || w.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待摆药', className: 'bg-slate-100 text-slate-700' },
      dispensing: { label: '摆药中', className: 'bg-blue-100 text-blue-700' },
      completed: { label: '已完成', className: 'bg-emerald-100 text-emerald-700' },
      checked: { label: '已核对', className: 'bg-purple-100 text-purple-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (w: typeof MOCK_WARDS[0]) => toast.info(`查看 ${w.ward} 摆药明细`);
  const handleStart = (w: typeof MOCK_WARDS[0]) => {
    setWards((prev) => prev.map((x) => x.id === w.id ? { ...x, status: 'dispensing', dispatcher: '李药师' } : x));
    toast.success(`开始 ${w.ward} 摆药`);
  };
  const handlePrint = (w: typeof MOCK_WARDS[0]) => {
    toast.success(`${w.ward} 摆药单已打印`);
  };
  const handleExport = () => toast.success('住院摆药记录已导出');
  const handleBatchStart = () => toast.success('批量摆药已开始');

  const confirmDelete = () => {
    if (deleteTarget) {
      setWards((prev) => prev.filter((w) => w.id !== deleteTarget.id));
      toast.success(`已删除摆药任务`);
      setDeleteTarget(null);
    }
  };

  const stats = {
    total: wards.length,
    pending: wards.filter((w) => w.status === 'pending').length,
    dispensing: wards.filter((w) => w.status === 'dispensing').length,
    completed: wards.filter((w) => w.status === 'completed').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">住院药房摆药</h1>
            <p className="text-sm text-slate-500">住院医嘱药品摆药与配送</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBatchStart}>
            <Package className="w-4 h-4 mr-1" /> 批量摆药
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><FileText className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.total}</div><div className="text-xs text-slate-500">病区总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center"><Clock className="w-4 h-4 text-slate-600" /></div>
              <div><div className="text-xl font-bold text-slate-600">{stats.pending}</div><div className="text-xs text-slate-500">待摆药</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Printer className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.dispensing}</div><div className="text-xs text-slate-500">摆药中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.completed}</div><div className="text-xs text-slate-500">已完成</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索病区/病区号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待摆药</SelectItem>
              <SelectItem value="dispensing">摆药中</SelectItem>
              <SelectItem value="completed">已完成</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            病区摆药列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 个病区</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>病区编号</TableHead>
                <TableHead>病区名称</TableHead>
                <TableHead>摆药日期</TableHead>
                <TableHead>患者数</TableHead>
                <TableHead>药品种类</TableHead>
                <TableHead>摆药人</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((w) => (
                <TableRow key={w.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{w.wardNo}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{w.ward}</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.patients}人</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.drugs}种</TableCell>
                  <TableCell className="text-sm text-slate-600">{w.dispatcher}</TableCell>
                  <TableCell>{getStatusBadge(w.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(w)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      {w.status === 'pending' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleStart(w)}>
                          开始摆药
                        </Button>
                      )}
                      {w.status === 'completed' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-purple-600" onClick={() => handlePrint(w)}>
                          打印
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(w)} aria-label="删除">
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
            <AlertDialogTitle>确认删除摆药任务</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除 <span className="font-medium text-slate-800">{deleteTarget?.ward}</span> 的摆药任务吗？此操作不可撤销。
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
