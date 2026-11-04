import { useState, useMemo } from 'react';
import {
  ArrowUpFromLine,
  Plus,
  Search,
  Filter,
  FileText,
  Package,
  Eye,
  CheckCircle2,
  Building2,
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

type OutboundStatus = '待出库' | '已出库' | '已取消';

interface OutboundItem {
  id: string;
  orderNo: string;
  department: string;
  drugName: string;
  quantity: number;
  unit: string;
  outboundDate: string;
  status: OutboundStatus;
  operator: string;
  purpose: string;
}

const mockData: OutboundItem[] = [
  { id: '1', orderNo: 'CK20261104001', department: '内科药房', drugName: '阿莫西林胶囊 0.25g*24粒', quantity: 50, unit: '盒', outboundDate: '2026-11-04 08:30', status: '已出库', operator: '张药师', purpose: '科室调拨' },
  { id: '2', orderNo: 'CK20261104002', department: '外科药房', drugName: '布洛芬缓释片 0.3g*20片', quantity: 30, unit: '盒', outboundDate: '2026-11-04 09:15', status: '已出库', operator: '李药师', purpose: '科室调拨' },
  { id: '3', orderNo: 'CK20261104003', department: '儿科药房', drugName: '小儿氨酚黄那敏颗粒', quantity: 80, unit: '盒', outboundDate: '2026-11-04 10:00', status: '待出库', operator: '-', purpose: '科室调拨' },
  { id: '4', orderNo: 'CK20261103001', department: '急诊科', drugName: '肾上腺素注射液 1mg', quantity: 20, unit: '支', outboundDate: '2026-11-03 14:30', status: '已出库', operator: '张药师', purpose: '急诊领用' },
  { id: '5', orderNo: 'CK20261103002', department: '手术室', drugName: '麻醉药品套装', quantity: 10, unit: '套', outboundDate: '2026-11-03 16:00', status: '已取消', operator: '-', purpose: '手术使用' },
];

const departments = ['内科药房', '外科药房', '儿科药房', '妇产科药房', '急诊科', '手术室', 'ICU药房', '门诊药房'];
const drugOptions = ['阿莫西林胶囊', '布洛芬缓释片', '小儿氨酚黄那敏颗粒', '胰岛素注射液', '肾上腺素注射液', '氯雷他定片', '维生素C片'];
const purposeOptions = ['科室调拨', '急诊领用', '手术使用', '报损销毁', '其他'];

const statusMap: Record<OutboundStatus, { label: string; className: string }> = {
  '待出库': { label: '待出库', className: 'bg-amber-100 text-amber-700' },
  '已出库': { label: '已出库', className: 'bg-green-100 text-green-700' },
  '已取消': { label: '已取消', className: 'bg-slate-100 text-slate-500' },
};

export default function DrugOutboundPage() {
  const [records, setRecords] = useState<OutboundItem[]>(mockData);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [deptFilter, setDeptFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);

  // 表单
  const [formDept, setFormDept] = useState('');
  const [formDrug, setFormDrug] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formUnit, setFormUnit] = useState('盒');
  const [formPurpose, setFormPurpose] = useState('科室调拨');

  const filtered = useMemo(() => {
    return records.filter((r) => {
      if (searchText && !r.drugName.includes(searchText) && !r.orderNo.includes(searchText)) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (deptFilter && r.department !== deptFilter) return false;
      return true;
    });
  }, [records, searchText, statusFilter, deptFilter]);

  const pendingCount = records.filter((r) => r.status === '待出库').length;
  const totalQty = filtered.reduce((sum, r) => sum + r.quantity, 0);

  const resetForm = () => {
    setFormDept('');
    setFormDrug('');
    setFormQty('');
    setFormUnit('盒');
    setFormPurpose('科室调拨');
  };

  const handleSubmit = () => {
    if (!formDept) {
      toast.error('请选择领用科室');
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
    const now = new Date();
    const newRecord: OutboundItem = {
      id: `out_${Date.now()}`,
      orderNo: `CK${now.toISOString().slice(0, 10).replace(/-/g, '')}${String(records.length + 1).padStart(3, '0')}`,
      department: formDept,
      drugName: formDrug,
      quantity: Number(formQty),
      unit: formUnit,
      outboundDate: now.toISOString().slice(0, 10),
      status: '待出库',
      operator: '-',
      purpose: formPurpose,
    };
    setRecords((prev) => [newRecord, ...prev]);
    toast.success('出库单已创建');
    setDialogOpen(false);
    resetForm();
  };

  const handleConfirmOutbound = (id: string) => {
    setRecords((prev) => prev.map((r) => (r.id === id ? { ...r, status: '已出库' as OutboundStatus, operator: '当前用户' } : r)));
    toast.success('出库确认成功');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品出库</h1>
          <p className="text-sm text-slate-500 mt-1">
            药品出库管理与出库单记录
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新增出库
        </Button>
      </div>

      {/* 统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{records.length}</div>
                <div className="text-xs text-slate-500 mt-0.5">出库单总数</div>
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
                <div className="text-xs text-slate-500 mt-0.5">待出库</div>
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
                <div className="text-2xl font-bold text-slate-800">{totalQty}</div>
                <div className="text-xs text-slate-500 mt-0.5">出库总数量</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-green-50 flex items-center justify-center">
                <ArrowUpFromLine className="w-5 h-5 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">8</div>
                <div className="text-xs text-slate-500 mt-0.5">领用科室</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Building2 className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 出库单列表 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            出库单列表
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
                  placeholder="单号/药品名称"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-1.5 w-[160px]">
              <Label className="text-xs">领用科室</Label>
              <Select value={deptFilter} onValueChange={setDeptFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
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
                  <SelectItem value="待出库">待出库</SelectItem>
                  <SelectItem value="已出库">已出库</SelectItem>
                  <SelectItem value="已取消">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="overflow-x-auto -mx-6 px-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>出库单号</TableHead>
                  <TableHead>领用科室</TableHead>
                  <TableHead>药品</TableHead>
                  <TableHead>数量</TableHead>
                  <TableHead>用途</TableHead>
                  <TableHead>出库日期</TableHead>
                  <TableHead>经办人</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead className="text-right">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-slate-400">
                      暂无出库记录
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-mono text-xs">{r.orderNo}</TableCell>
                      <TableCell>{r.department}</TableCell>
                      <TableCell className="max-w-[200px]">
                        <div className="truncate">{r.drugName}</div>
                      </TableCell>
                      <TableCell>{r.quantity} {r.unit}</TableCell>
                      <TableCell>{r.purpose}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.outboundDate}</TableCell>
                      <TableCell>{r.operator}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[r.status].className}>
                          {statusMap[r.status].label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status === '待出库' ? (
                          <Button size="sm" onClick={() => handleConfirmOutbound(r.id)}>
                            <CheckCircle2 className="w-3.5 h-3.5 mr-1" />
                            确认出库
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

      {/* 新增出库弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={(open) => { setDialogOpen(open); if (!open) resetForm(); }}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>新增出库单</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="outbound-dept">领用科室 *</Label>
              <Select value={formDept} onValueChange={setFormDept}>
                <SelectTrigger id="outbound-dept">
                  <SelectValue placeholder="请选择科室" />
                </SelectTrigger>
                <SelectContent>
                  {departments.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="outbound-drug">药品 *</Label>
              <Select value={formDrug} onValueChange={setFormDrug}>
                <SelectTrigger id="outbound-drug">
                  <SelectValue placeholder="请选择药品" />
                </SelectTrigger>
                <SelectContent>
                  {drugOptions.map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="outbound-qty">数量 *</Label>
                <Input
                  id="outbound-qty"
                  type="number"
                  min={1}
                  value={formQty}
                  onChange={(e) => setFormQty(e.target.value)}
                  placeholder="数量"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="outbound-unit">单位</Label>
                <Select value={formUnit} onValueChange={setFormUnit}>
                  <SelectTrigger id="outbound-unit">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="盒">盒</SelectItem>
                    <SelectItem value="瓶">瓶</SelectItem>
                    <SelectItem value="支">支</SelectItem>
                    <SelectItem value="袋">袋</SelectItem>
                    <SelectItem value="套">套</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="outbound-purpose">出库用途</Label>
              <Select value={formPurpose} onValueChange={setFormPurpose}>
                <SelectTrigger id="outbound-purpose">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {purposeOptions.map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit}>创建出库单</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
