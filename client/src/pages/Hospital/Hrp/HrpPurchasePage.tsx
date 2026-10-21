import { useState } from 'react';
import { ShoppingCart, Search, Plus, Eye, Trash2, Download, Truck, Package, CheckCircle, Clock, XCircle } from 'lucide-react';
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

const MOCK_PURCHASE = [
  { id: 'PO202401001', subject: '一次性耗材采购', supplier: '国药集团', amount: 45680, items: 15, applicant: '李主任', status: 'pending', date: '2024-01-10', expectDate: '2024-01-18' },
  { id: 'PO202401002', subject: '消毒用品补货', supplier: '利尔康', amount: 12560, items: 8, applicant: '王科长', status: 'approved', date: '2024-01-12', expectDate: '2024-01-20' },
  { id: 'PO202401003', subject: '手术用品采购', supplier: '奥美医疗', amount: 89600, items: 20, applicant: '张主任', status: 'shipping', date: '2024-01-08', expectDate: '2024-01-15' },
  { id: 'PO202401004', subject: '检查电极补货', supplier: '理邦仪器', amount: 28500, items: 5, applicant: '赵主任', status: 'received', date: '2024-01-05', expectDate: '2024-01-12' },
  { id: 'PO202401005', subject: '后勤物资采购', supplier: '得力医疗', amount: 15800, items: 12, applicant: '孙主任', status: 'pending', date: '2024-01-14', expectDate: '2024-01-22' },
  { id: 'PO202401006', subject: '敷料物资采购', supplier: '振德医疗', amount: 22600, items: 10, applicant: '钱护士长', status: 'rejected', date: '2024-01-11', expectDate: '—' },
  { id: 'PO202401007', subject: '输液器批量采购', supplier: '威高集团', amount: 56800, items: 6, applicant: '李主任', status: 'approved', date: '2024-01-09', expectDate: '2024-01-17' },
  { id: 'PO202401008', subject: '口罩库存补充', supplier: '3M中国', amount: 32000, items: 4, applicant: '王科长', status: 'received', date: '2024-01-03', expectDate: '2024-01-10' },
];

export default function HrpPurchasePage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [orders, setOrders] = useState(MOCK_PURCHASE);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_PURCHASE[0] | null>(null);

  const filtered = orders.filter((o) => {
    const matchKw = o.subject.includes(search) || o.supplier.includes(search) || o.id.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    return matchKw && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待审批', className: 'bg-amber-100 text-amber-700' },
      approved: { label: '已审批', className: 'bg-blue-100 text-blue-700' },
      shipping: { label: '配送中', className: 'bg-purple-100 text-purple-700' },
      received: { label: '已入库', className: 'bg-emerald-100 text-emerald-700' },
      rejected: { label: '已驳回', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (o: typeof MOCK_PURCHASE[0]) => toast.info(`查看采购单 ${o.id} 详情`);
  const handleAdd = () => toast.success('打开新建采购单');
  const handleExport = () => toast.success('采购数据已导出');
  const handleApprove = (o: typeof MOCK_PURCHASE[0]) => {
    setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: 'approved' } : x));
    toast.success(`采购单 ${o.id} 已审批通过`);
  };
  const handleReceive = (o: typeof MOCK_PURCHASE[0]) => {
    setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: 'received' } : x));
    toast.success(`采购单 ${o.id} 已确认入库`);
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      toast.success(`已删除采购单 ${deleteTarget.id}`);
      setDeleteTarget(null);
    }
  };

  const totalAmount = orders.filter((o) => o.status !== 'rejected').reduce((s, o) => s + o.amount, 0);
  const pendingCount = orders.filter((o) => o.status === 'pending').length;
  const shippingCount = orders.filter((o) => o.status === 'shipping').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <ShoppingCart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">采购管理</h1>
            <p className="text-sm text-slate-500">物资采购订单管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新建采购
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><ShoppingCart className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{orders.length}</div><div className="text-xs text-slate-500">采购单</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Clock className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{pendingCount}</div><div className="text-xs text-slate-500">待审批</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><Truck className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{shippingCount}</div><div className="text-xs text-slate-500">配送中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Package className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{(totalAmount / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">采购总额</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索采购单/主题/供应商" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待审批</SelectItem>
              <SelectItem value="approved">已审批</SelectItem>
              <SelectItem value="shipping">配送中</SelectItem>
              <SelectItem value="received">已入库</SelectItem>
              <SelectItem value="rejected">已驳回</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            采购单列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 单</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>采购单号</TableHead>
                <TableHead>主题</TableHead>
                <TableHead>供应商</TableHead>
                <TableHead>物品种类</TableHead>
                <TableHead>金额(元)</TableHead>
                <TableHead>申请人</TableHead>
                <TableHead>申请日期</TableHead>
                <TableHead>预计到货</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{o.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{o.subject}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.supplier}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.items}种</TableCell>
                  <TableCell className="text-sm font-semibold text-slate-800">¥{o.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.applicant}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.expectDate}</TableCell>
                  <TableCell>{getStatusBadge(o.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(o)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      {o.status === 'pending' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleApprove(o)}>
                          <CheckCircle size={14} className="mr-1" /> 审批
                        </Button>
                      )}
                      {o.status === 'shipping' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-purple-600" onClick={() => handleReceive(o)}>
                          确认入库
                        </Button>
                      )}
                      {o.status === 'pending' && (
                        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(o)} aria-label="删除">
                          <Trash2 size={14} className="text-red-500" />
                        </Button>
                      )}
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
            <AlertDialogTitle>确认删除采购单</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除采购单 <span className="font-medium text-slate-800">{deleteTarget?.id}</span> 吗？此操作不可撤销。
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
