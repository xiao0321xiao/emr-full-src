import { useState } from 'react';
import { Pill, Search, Plus, Eye, Edit, Trash2, Download, Package, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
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

const MOCK_ORDERS = [
  { id: 'MZ202401150001', patient: '张三', prescriptionNo: 'CP202401150001', date: '2024-01-15 09:15', dept: '内科', doctor: '王医生', drugs: '阿莫西林胶囊 0.25g×24粒', status: 'dispatched', qty: 24, price: 25.80, window: 1 },
  { id: 'MZ202401150002', patient: '李四', prescriptionNo: 'CP202401150002', date: '2024-01-15 09:20', dept: '外科', doctor: '李医生', drugs: '布洛芬缓释胶囊 0.3g×20粒', status: 'picking', qty: 20, price: 18.50, window: 2 },
  { id: 'MZ202401150003', patient: '王五', prescriptionNo: 'CP202401150003', date: '2024-01-15 09:25', dept: '儿科', doctor: '赵医生', drugs: '小儿氨酚黄那敏颗粒 10袋', status: 'pending', qty: 10, price: 12.00, window: 3 },
  { id: 'MZ202401150004', patient: '赵六', prescriptionNo: 'CP202401150004', date: '2024-01-15 09:30', dept: '心内科', doctor: '钱医生', drugs: '硝苯地平控释片 30mg×7片×2盒', status: 'picking', qty: 14, price: 45.60, window: 1 },
  { id: 'MZ202401150005', patient: '孙七', prescriptionNo: 'CP202401150005', date: '2024-01-15 09:35', dept: '呼吸科', doctor: '周医生', drugs: '氨溴索口服溶液 100ml', status: 'dispatched', qty: 1, price: 22.00, window: 2 },
  { id: 'MZ202401150006', patient: '周八', prescriptionNo: 'CP202401150006', date: '2024-01-15 09:40', dept: '妇科', doctor: '吴医生', drugs: '黄体酮胶囊 50mg×30粒', status: 'pending', qty: 30, price: 38.00, window: 3 },
  { id: 'MZ202401150007', patient: '吴九', prescriptionNo: 'CP202401150007', date: '2024-01-15 09:45', dept: '皮肤科', doctor: '郑医生', drugs: '氯雷他定片 10mg×6片', status: 'dispatched', qty: 6, price: 15.00, window: 1 },
  { id: 'MZ202401150008', patient: '郑十', prescriptionNo: 'CP202401150008', date: '2024-01-15 09:50', dept: '骨科', doctor: '王医生', drugs: '云南白药气雾剂 85g', status: 'picking', qty: 1, price: 32.00, window: 2 },
];

export default function OutpatientPharmacyPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [windowFilter, setWindowFilter] = useState('all');
  const [orders, setOrders] = useState(MOCK_ORDERS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_ORDERS[0] | null>(null);

  const filtered = orders.filter((o) => {
    const matchKw = o.patient.includes(search) || o.prescriptionNo.includes(search) || o.drugs.includes(search);
    const matchStatus = statusFilter === 'all' || o.status === statusFilter;
    const matchWindow = windowFilter === 'all' || String(o.window) === windowFilter;
    return matchKw && matchStatus && matchWindow;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      pending: { label: '待调配', className: 'bg-slate-100 text-slate-700' },
      picking: { label: '调配中', className: 'bg-blue-100 text-blue-700' },
      dispatched: { label: '已发药', className: 'bg-emerald-100 text-emerald-700' },
      returned: { label: '已退药', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.pending;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (o: typeof MOCK_ORDERS[0]) => toast.info(`查看处方 ${o.prescriptionNo}`);
  const handleDispense = (o: typeof MOCK_ORDERS[0]) => {
    setOrders((prev) => prev.map((x) => x.id === o.id ? { ...x, status: 'dispatched' } : x));
    toast.success(`处方 ${o.prescriptionNo} 发药完成`);
  };
  const handleBatchDispatch = () => toast.success('批量发药操作已执行');
  const handleExport = () => toast.success('门诊发药记录已导出');

  const confirmDelete = () => {
    if (deleteTarget) {
      setOrders((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      toast.success(`已删除处方记录`);
      setDeleteTarget(null);
    }
  };

  const stats = {
    today: orders.length,
    pending: orders.filter((o) => o.status === 'pending').length,
    picking: orders.filter((o) => o.status === 'picking').length,
    dispatched: orders.filter((o) => o.status === 'dispatched').length,
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Pill className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">门诊药房发药</h1>
            <p className="text-sm text-slate-500">门诊处方调配与发药</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBatchDispatch}>
            <CheckCircle className="w-4 h-4 mr-1" /> 批量发药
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
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Package className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{stats.today}</div><div className="text-xs text-slate-500">今日处方</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center"><Clock className="w-4 h-4 text-slate-600" /></div>
              <div><div className="text-xl font-bold text-slate-600">{stats.pending}</div><div className="text-xs text-slate-500">待调配</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{stats.picking}</div><div className="text-xs text-slate-500">调配中</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{stats.dispatched}</div><div className="text-xs text-slate-500">已发药</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索患者/处方号/药品" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="pending">待调配</SelectItem>
              <SelectItem value="picking">调配中</SelectItem>
              <SelectItem value="dispatched">已发药</SelectItem>
            </SelectContent>
          </Select>
          <Select value={windowFilter} onValueChange={setWindowFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="发药窗口" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部窗口</SelectItem>
              <SelectItem value="1">1号窗口</SelectItem>
              <SelectItem value="2">2号窗口</SelectItem>
              <SelectItem value="3">3号窗口</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            处方发药列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 张</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>处方号</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>医生</TableHead>
                <TableHead>药品</TableHead>
                <TableHead>发药窗口</TableHead>
                <TableHead>金额</TableHead>
                <TableHead>调配时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((o) => (
                <TableRow key={o.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{o.prescriptionNo}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{o.patient}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{o.doctor}</TableCell>
                  <TableCell className="text-sm text-slate-700 max-w-[200px] truncate" title={o.drugs}>{o.drugs}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{o.window}号窗口</Badge></TableCell>
                  <TableCell className="text-sm text-slate-700">¥{o.price.toFixed(2)}</TableCell>
                  <TableCell className="text-xs text-slate-500">{o.date}</TableCell>
                  <TableCell>{getStatusBadge(o.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(o)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      {o.status !== 'dispatched' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleDispense(o)}>
                          发药
                        </Button>
                      )}
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(o)} aria-label="删除">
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
            <AlertDialogTitle>确认删除处方</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除处方 <span className="font-medium text-slate-800">{deleteTarget?.prescriptionNo}</span> 吗？此操作不可撤销。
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
