import { useState, useMemo } from 'react';
import {
  ArrowDownToLine,
  Plus,
  Search,
  Filter,
  FileText,
  Package,
  X,
  Eye,
  CheckCircle2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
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
import { toast } from 'sonner';

type InboundStatus = '待入库' | '已入库' | '已取消';

interface InboundItem {
  id: string;
  orderNo: string;
  supplier: string;
  drugName: string;
  quantity: number;
  unit: string;
  amount: number;
  inboundDate: string;
  status: InboundStatus;
  operator: string;
}

const mockData: InboundItem[] = [
  { id: '1', orderNo: 'RK20261104001', supplier: '国药集团', drugName: '阿莫西林胶囊 0.25g*24粒', quantity: 200, unit: '盒', amount: 2400.0, inboundDate: '2026-11-04 09:00', status: '已入库', operator: '张药师' },
  { id: '2', orderNo: 'RK20261104002', supplier: '上药控股', drugName: '布洛芬缓释片 0.3g*20片', quantity: 150, unit: '盒', amount: 1800.0, inboundDate: '2026-11-04 10:30', status: '已入库', operator: '李药师' },
  { id: '3', orderNo: 'RK20261104003', supplier: '华润医药', drugName: '胰岛素注射液 300U/3ml', quantity: 100, unit: '支', amount: 5600.0, inboundDate: '2026-11-04 11:00', status: '待入库', operator: '-' },
  { id: '4', orderNo: 'RK20261103001', supplier: '国药集团', drugName: '维生素C片 0.1g*100片', quantity: 300, unit: '瓶', amount: 900.0, inboundDate: '2026-11-03 14:20', status: '已入库', operator: '张药师' },
  { id: '5', orderNo: 'RK20261103002', supplier: '九州通医药', drugName: '氯雷他定片 10mg*6片', quantity: 500, unit: '盒', amount: 4500.0, inboundDate: '2026-11-03 15:45', status: '已取消', operator: '-' },
];

const suppliers = ['国药集团', '上药控股', '华润医药', '九州通医药', '广药集团'];
const drugOptions = ['阿莫西林胶囊', '布洛芬缓释片', '胰岛素注射液', '维生素C片', '氯雷他定片', '奥美拉唑肠溶胶囊'];

const statusMap: Record<InboundStatus, { label: string; className: string }> = {
  '待入库': { label: '待入库', className: 'bg-amber-100 text-amber-700' },
  '已入库': { label: '已入库', className: 'bg-green-100 text-green-700' },
  '已取消': { label: '已取消', className: 'bg-slate-100 text-slate-500' },
};

export default function DrugInboundPage() {
  const [records, setRecords] = useState<InboundItem[]>(mockData);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  // 表单
  const [formSupplier, setFormSupplier] = useState('');
  const [formDrug, setFormDrug] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formUnit, setFormUnit] = useState('盒');
  const [formUnitPrice, setFormUnitPrice] = useState('');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (searchText && !r.drugName.includes(searchText) && !r.orderNo.includes(searchText) && !r.supplier.includes(searchText)) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (supplierFilter && r.supplier !== supplierFilter) return false;
      return true;
    });
  }, [records, searchText, statusFilter, supplierFilter]);

  const totalAmount = filtered.reduce((sum, r) => sum + r.amount, 0);
  const pendingCount = records.filter((r) => r.status === '待入库').length;

  const resetForm = () => {
    setFormSupplier('');
    setFormDrug('');
    setFormQty('');
    setFormUnit('盒');
    setFormUnitPrice('');
  };

  const handleSubmit = () => {
    if (!formSupplier) {
      toast.error('请选择供应商');
      return;
    }
    if (!formDrug) {
      toast.error('请选择药品');
      return;
    }
    if (!formQty || Number(formQty) <= 0) {
      toast.error('请输入有效数量');
      return;
    }
    const qty = Number(formQty);
    const unitPrice = Number(formUnitPrice) || 12;
    const amount = qty * unitPrice;
    const now = new Date();
    const newRecord: InboundItem = {
      id: `in_${Date.now()}`,
      orderNo: `RK${now.toISOString().slice(0, 10).replace(/-/g, '')}${String(records.length + 1).padStart(3, '0')}`,
      supplier: formSupplier,
      drugName: formDrug,
      quantity: qty,
      unit: formUnit,
      amount,
      inboundDate: now.toISOString().slice(0, 10),
      status: '待入库',
      operator: '-',
    };
    setRecords((prev) => [newRecord, ...prev]);
    toast.success(`入库单已创建，合计 ¥${amount.toFixed(2)}`);
    setDialogOpen(false);
    resetForm();
  };

  const handleConfirmInbound = (id: string) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: '已入库' as InboundStatus, operator: '当前用户' } : r)));
    toast.success('入库确认成功');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品入库</h1>
          <p className="text-sm text-slate-500 mt-1">
            药品采购入库管理与入库单记录
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新增入库
        </Button>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{records.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">入库单总数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{pendingCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">待入库</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center">
                <Package className="w-5 h-5 text-amber-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">¥{totalAmount.toLocaleString()}</div>
                <div className="text-xs text-slate-500 mt-0.5">入库总金额</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <ArrowDownToLine className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{suppliers.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">供应商</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Package className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 入库单列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            入库单列表
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0 space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-1.5 flex-1 min-w-[200px] max-w-[280px]">
              <Label className="text-xs">搜索</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="单号/药品/供应商"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">供应商</Label>
              <Select value={supplierFilter} onValueChange={setSupplierFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  {suppliers.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5 w-[140px]">
              <Label className="text-xs">状态</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部状态</SelectItem>
                  <SelectItem value="待入库">待入库</SelectItem>
                  <SelectItem value="已入库">已入库</SelectItem>
                  <SelectItem value="已取消">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>入库单号</TableHead>
                  <TableHead>供应商</TableHead>
                  <TableHead>药品</TableHead>
                  <TableHead>数量</TableHead>
                  <TableHead>金额</TableHead>
                  <TableHead>入库日期</TableHead>
                  <TableHead>经办人</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-slate-400">
                      暂无入库记录
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.orderNo}</TableCell>
                      <TableCell>{r.supplier}</TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="truncate">{r.drugName}</div>
                      </TableCell>
                      <TableCell>{r.quantity} {r.unit}</TableCell>
                      <TableCell className="font-medium text-blue-600">¥{r.amount.toLocaleString()}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.inboundDate}</TableCell>
                      <TableCell>{r.operator}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[r.status].className}>
                          {statusMap[r.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === '待入库' ? (
                          <Button size="sm" onClick={() => handleConfirmInbound(r.id)}>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            确认入库
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm">
                            <Eye className="w-4 h-4 mr-1" />
                            查看
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新增入库弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新增入库单</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="inbound-supplier">供应商 *</Label>
              <Select value={formSupplier} onValueChange={setFormSupplier}>
                <SelectTrigger id="inbound-supplier">
                  <SelectValue placeholder="请选择供应商" />
                </SelectTrigger>
                <SelectContent>
                  {suppliers.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="inbound-drug">药品 *</Label>
              <Select value={formDrug} onValueChange={setFormDrug}>
                <SelectTrigger id="inbound-drug">
                  <SelectValue placeholder="请选择药品" />
                </SelectTrigger>
                <SelectContent>
                  {drugOptions.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label htmlFor="inbound-qty">数量 *</Label>
                <Input
                  id="inbound-qty"
                  type="number"
                  min={1}
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  placeholder="数量"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="inbound-unit">单位</Label>
                <Select value={formUnit} onValueChange={setFormUnit}>
                  <SelectTrigger id="inbound-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="盒">盒</SelectItem>
                    <SelectItem value="瓶">瓶</SelectItem>
                    <SelectItem value="支">支</SelectItem>
                    <SelectItem value="袋">袋</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="inbound-price">单价</Label>
                <Input
                  id="inbound-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={formUnitPrice}
                  onChange={(e) => setFormUnitPrice(e.target.value)}
                  placeholder="¥"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>创建入库单</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
