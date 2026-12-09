import { useState, useMemo, useEffect, useCallback } from 'react';
import { logger } from '@lark-apaas/client-toolkit/logger';
import {
  ArrowDownToLine,
  Plus,
  Search,
  Filter,
  FileText,
  Package,
  Eye,
  CheckCircle2,
  Loader2,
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
import * as api from '@client/src/api';
import type { HisInventoryOrder, HisDrugInventory } from '@shared/api.interface';

interface DrugOption {
  id: string;
  name: string;
  spec: string;
  unit: string;
  price: number;
  stock: number;
}

const suppliers = ['国药集团', '上药控股', '华润医药', '九州通医药', '广药集团'];

const statusMap: Record<string, { label: string; className: string }> = {
  draft: { label: '待入库', className: 'bg-amber-100 text-amber-700' },
  submitted: { label: '已提交', className: 'bg-blue-100 text-blue-700' },
  completed: { label: '已入库', className: 'bg-green-100 text-green-700' },
};

function formatDate(value?: string) {
  return value ? value.slice(0, 10) : '—';
}

export default function DrugInboundPage() {
  const [orders, setOrders] = useState<HisInventoryOrder[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [supplierFilter, setSupplierFilter] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [drugs, setDrugs] = useState<DrugOption[]>([]);
  const [confirmingId, setConfirmingId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [formSupplier, setFormSupplier] = useState('');
  const [formDrugId, setFormDrugId] = useState('');
  const [formQty, setFormQty] = useState('');
  const [formUnitPrice, setFormUnitPrice] = useState('');

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.his.listInventoryOrders({ page: 1, pageSize: 100, type: 'purchase' });
      setOrders(res.items || []);
    } catch (error) {
      logger.error('获取入库单失败', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    api.his.listDrugInventory()
      .then((list: HisDrugInventory[]) => {
        setDrugs(list.map((d) => ({
          id: d.id,
          name: d.drugName,
          spec: d.specLabel || '',
          unit: d.unit || '盒',
          price: Number(d.unitPrice) || 0,
          stock: Number(d.quantity) || 0,
        })));
      })
      .catch((error) => logger.error('获取药品库存失败', error));
  }, [fetchOrders]);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const kw = searchText.trim();
      if (kw && !o.orderNo.includes(kw) && !(o.supplier || '').includes(kw)
        && !o.items.some((it) => it.drugName.includes(kw))) return false;
      if (statusFilter && o.status !== statusFilter) return false;
      if (supplierFilter && o.supplier !== supplierFilter) return false;
      return true;
    });
  }, [orders, searchText, statusFilter, supplierFilter]);

  const totalAmount = filtered.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const pendingCount = orders.filter((o) => o.status === 'draft').length;
  const supplierCount = new Set(orders.map((o) => o.supplier).filter(Boolean)).size;

  const currentDrug = drugs.find((d) => d.id === formDrugId);
  const estimateAmount = (Number(formQty) || 0) * (Number(formUnitPrice) || currentDrug?.price || 0);

  const resetForm = () => {
    setFormSupplier('');
    setFormDrugId('');
    setFormQty('');
    setFormUnitPrice('');
  };

  const handleSubmit = async () => {
    if (!formSupplier) {
      toast.error('请选择供应商');
      return;
    }
    if (!currentDrug) {
      toast.error('请选择药品');
      return;
    }
    if (!formQty || Number(formQty) <= 0) {
      toast.error('请输入有效数量');
      return;
    }
    const qty = Number(formQty);
    const unitPrice = Number(formUnitPrice) || currentDrug.price;
    setSubmitting(true);
    try {
      const user = (() => {
        try {
          return JSON.parse(localStorage.getItem('his_user') || '{}');
        } catch {
          return {};
        }
      })();
      await api.his.createInventoryOrder({
        type: 'purchase',
        supplier: formSupplier,
        operator: user?.name || '乐可',
        items: [{
          drugId: currentDrug.id,
          drugName: currentDrug.name,
          specLabel: currentDrug.spec,
          quantity: qty,
          unitPrice,
          subtotal: qty * unitPrice,
        }],
      });
      toast.success(`入库单已创建，合计 ¥${(qty * unitPrice).toFixed(2)}`);
      setDialogOpen(false);
      resetForm();
      fetchOrders();
    } catch (error) {
      logger.error('创建入库单失败', error);
      toast.error('创建入库单失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  const handleConfirmInbound = async (id: string) => {
    setConfirmingId(id);
    try {
      await api.his.submitInventoryOrder(id);
      toast.success('入库确认成功，库存已增加');
      fetchOrders();
    } catch (error) {
      logger.error('确认入库失败', error);
      toast.error('确认入库失败，请稍后重试');
    } finally {
      setConfirmingId('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品入库</h1>
          <p className="text-sm text-slate-500 mt-1">采购入库单管理与库存联动</p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          新增入库
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{orders.length}</div>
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
                <div className="text-2xl font-bold text-slate-800">{supplierCount}</div>
                <div className="text-xs text-slate-500 mt-0.5">供应商</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-50 flex items-center justify-center">
                <Package className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Filter className="w-4 h-4 text-blue-600" />
            入库单列表
            {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-400" />}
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
                  <SelectItem value="draft">待入库</SelectItem>
                  <SelectItem value="completed">已入库</SelectItem>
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
                      {loading ? '加载中...' : '暂无入库记录'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filtered.map((o) => {
                    const drugsText = (o.items || []).map((it) => `${it.drugName}${it.specLabel ? `（${it.specLabel}）` : ''}`).join('、') || '—';
                    const qtyText = (o.items || []).map((it) => `${it.quantity}`).join('、') || '—';
                    return (
                      <TableRow key={o.id}>
                        <TableCell className="font-mono text-xs">{o.orderNo}</TableCell>
                        <TableCell>{o.supplier || '—'}</TableCell>
                        <TableCell className="max-w-[200px]">
                          <div className="truncate" title={drugsText}>{drugsText}</div>
                        </TableCell>
                        <TableCell>{qtyText}</TableCell>
                        <TableCell className="font-medium text-blue-600">
                          ¥{Number(o.totalAmount || 0).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-sm text-slate-500">{formatDate(o.createdAt)}</TableCell>
                        <TableCell>{o.operator || '—'}</TableCell>
                        <TableCell>
                          <Badge className={(statusMap[o.status] || statusMap.draft).className}>
                            {(statusMap[o.status] || statusMap.draft).label}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          {o.status === 'draft' ? (
                            <Button size="sm" disabled={confirmingId === o.id} onClick={() => handleConfirmInbound(o.id)}>
                              {confirmingId === o.id
                                ? <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />
                                : <CheckCircle2 className="w-3.5 h-3.5 mr-1" />}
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
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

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
              <Select value={formDrugId} onValueChange={setFormDrugId}>
                <SelectTrigger id="inbound-drug">
                  <SelectValue placeholder="请选择药品" />
                </SelectTrigger>
                <SelectContent>
                  {drugs.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.name}{d.spec ? ` ${d.spec}` : ''}（现有库存 {d.stock}）
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                <Label htmlFor="inbound-price">单价</Label>
                <Input
                  id="inbound-price"
                  type="number"
                  min={0}
                  step="0.01"
                  value={formUnitPrice}
                  onChange={(e) => setFormUnitPrice(e.target.value)}
                  placeholder={currentDrug ? `默认 ¥${currentDrug.price}` : '¥'}
                />
              </div>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg flex items-center justify-between">
              <span className="text-sm text-slate-600">合计金额</span>
              <span className="text-lg font-bold text-blue-600">¥{estimateAmount.toFixed(2)}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setDialogOpen(false); resetForm(); }}>取消</Button>
            <Button onClick={handleSubmit} disabled={submitting}>
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              创建入库单
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
