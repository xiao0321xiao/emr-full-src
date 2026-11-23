import { useState, useMemo } from 'react';
import {
  Warehouse,
  Plus,
  Search,
  Package,
  AlertTriangle,
  ArrowLeftRight,
  Edit2,
  X,
  FileText,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { useHrpStorage, genId, SEED_WAREHOUSE_RECORDS } from './storage';
import type { InventoryItem, WarehouseRecord } from './storage';

interface WarehouseInfo {
  id: string;
  name: string;
  code: string;
  type: string;
  manager: string;
  managerId?: string;
  location: string;
  phone?: string;
  status: '启用' | '停用';
  remark?: string;
}

const DEFAULT_WAREHOUSES: WarehouseInfo[] = [
  { id: 'WH001', name: '西药库', code: 'XYK', type: '药品', manager: '', location: '住院楼1层', status: '启用' },
  { id: 'WH002', name: '中药库', code: 'ZYK', type: '药品', manager: '', location: '住院楼1层', status: '启用' },
  { id: 'WH003', name: '耗材库', code: 'HCK', type: '耗材', manager: '', location: '后勤楼1层', status: '启用' },
  { id: 'WH004', name: '试剂库', code: 'SJK', type: '试剂', manager: '', location: '检验楼2层', status: '启用' },
  { id: 'WH005', name: '总务库', code: 'ZWK', type: '后勤', manager: '', location: '后勤楼2层', status: '启用' },
];

export default function HrpWarehousePage() {
  // 仓库信息（初始有默认仓库，localStorage持久化）
  const [warehouses, setWarehouses] = useHrpStorage<WarehouseInfo[]>('warehouses', DEFAULT_WAREHOUSES);
  const [inventory] = useHrpStorage<InventoryItem[]>('inventory', []);
  const [warehouseRecords] = useHrpStorage<WarehouseRecord[]>('warehouse_records', SEED_WAREHOUSE_RECORDS);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [editingWh, setEditingWh] = useState<WarehouseInfo | null>(null);
  const [formData, setFormData] = useState<Partial<WarehouseInfo>>({});
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [transferForm, setTransferForm] = useState({
    name: '',
    spec: '',
    qty: 1,
    unit: '个',
    fromWarehouse: '',
    toWarehouse: '',
    batchNo: '',
    person: '',
    personId: '',
    date: new Date().toISOString().slice(0, 10),
    remark: '',
  });

  const filtered = useMemo(() => warehouses.filter((w) => {
    if (searchKeyword && !w.name.includes(searchKeyword) && !w.code.includes(searchKeyword)) return false;
    return true;
  }), [warehouses, searchKeyword]);

  // 每个仓库的库存统计
  const warehouseStats = useMemo(() => {
    const map: Record<string, { itemCount: number; totalValue: number; lowStock: number }> = {};
    for (const wh of warehouses) {
      const items = inventory.filter((i) => i.warehouse === wh.name);
      map[wh.id] = {
        itemCount: items.length,
        totalValue: items.reduce((s, i) => s + i.stock * i.price, 0),
        lowStock: items.filter((i) => i.stock < i.safety).length,
      };
    }
    return map;
  }, [warehouses, inventory]);

  const activeWarehouseCount = warehouses.filter((w) => w.status === '启用').length;
  const totalInventoryValue = inventory.reduce((s, i) => s + i.stock * i.price, 0);

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const openAddDialog = () => {
    setEditingWh(null);
    setFormData({
      name: '',
      code: '',
      type: '药品',
      manager: '',
      managerId: '',
      location: '',
      phone: '',
      status: '启用',
      remark: '',
    });
    setShowDialog(true);
  };

  const openEditDialog = (wh: WarehouseInfo) => {
    setEditingWh(wh);
    setFormData({ ...wh });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      toast.error('请输入仓库名称');
      return;
    }
    if (!formData.code?.trim()) {
      toast.error('请输入仓库编码');
      return;
    }

    if (editingWh) {
      setWarehouses(warehouses.map((w) => (w.id === editingWh.id ? { ...w, ...formData } as WarehouseInfo : w)));
      toast.success('修改成功');
    } else {
      const newWh: WarehouseInfo = {
        id: genId('WH'),
        name: formData.name || '',
        code: formData.code || '',
        type: formData.type || '药品',
        manager: formData.manager || '',
        managerId: formData.managerId,
        location: formData.location || '',
        phone: formData.phone,
        status: formData.status || '启用',
        remark: formData.remark,
      };
      setWarehouses([...warehouses, newWh]);
      toast.success('仓库创建成功');
    }
    setShowDialog(false);
  };

  const handleTransfer = () => {
    if (!transferForm.name.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (!transferForm.fromWarehouse || !transferForm.toWarehouse) {
      toast.error('请选择调出和调入仓库');
      return;
    }
    if (transferForm.fromWarehouse === transferForm.toWarehouse) {
      toast.error('调出和调入仓库不能相同');
      return;
    }
    if (transferForm.qty <= 0) {
      toast.error('数量必须大于0');
      return;
    }
    toast.success('调拨登记成功');
    setShowTransferDialog(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Warehouse className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">仓库管理</h1>
            <p className="text-sm text-slate-500">仓库台账 · 库存调拨 · 仓储监控</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowTransferDialog(true)}>
            <ArrowLeftRight className="w-4 h-4 mr-1" />
            库存调拨
          </Button>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="w-4 h-4 mr-1" />
            新增仓库
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Warehouse className="w-4 h-4 text-emerald-500" />
              仓库数量
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{warehouses.length}</div>
            <div className="text-xs text-slate-400 mt-1">启用 {activeWarehouseCount} 个</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-cyan-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4 text-cyan-500" />
              库存总值
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">{formatMoney(totalInventoryValue)}</div>
            <div className="text-xs text-slate-400 mt-1">全仓库合计</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              低库存预警
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {inventory.filter((i) => i.stock < i.safety).length}
            </div>
            <div className="text-xs text-slate-400 mt-1">需补货</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-purple-500" />
              本月调拨
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {warehouseRecords.filter((r) => r.type === 'transfer').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">次调拨记录</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <div className="flex items-center gap-3">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="搜索仓库名称/编码"
            className="pl-8 text-sm h-9"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
          />
        </div>
      </div>

      {/* 仓库列表卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.length === 0 ? (
          <Card className="col-span-full">
            <CardContent className="py-12 text-center text-slate-400 text-sm">
              暂无仓库数据
            </CardContent>
          </Card>
        ) : (
          filtered.map((wh) => {
            const stats = warehouseStats[wh.id] || { itemCount: 0, totalValue: 0, lowStock: 0 };
            return (
              <Card key={wh.id} className="overflow-hidden hover:shadow-md transition-shadow">
                <CardHeader className="py-3 px-4 bg-slate-50 border-b border-slate-200 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base font-medium flex items-center gap-2">
                      <Warehouse className="w-4 h-4 text-emerald-600" />
                      {wh.name}
                    </CardTitle>
                    <p className="text-xs text-slate-500 mt-0.5">编码：{wh.code}</p>
                  </div>
                  <Badge
                    variant="outline"
                    className={`text-xs ${wh.status === '启用' ? 'bg-emerald-50 text-emerald-700 border-0' : 'bg-slate-100 text-slate-500 border-0'}`}
                  >
                    {wh.status}
                  </Badge>
                </CardHeader>
                <CardContent className="p-4">
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div>
                      <p className="text-xl font-bold text-slate-800">{stats.itemCount}</p>
                      <p className="text-xs text-slate-500">物资种类</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-emerald-600">
                        {stats.totalValue >= 10000
                          ? (stats.totalValue / 10000).toFixed(1) + '万'
                          : stats.totalValue.toLocaleString()}
                      </p>
                      <p className="text-xs text-slate-500">库存价值</p>
                    </div>
                    <div>
                      <p className={`text-xl font-bold ${stats.lowStock > 0 ? 'text-red-600' : 'text-slate-400'}`}>
                        {stats.lowStock}
                      </p>
                      <p className="text-xs text-slate-500">预警数</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-1 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">类型</span>
                      <Badge variant="outline" className="text-xs">{wh.type}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">管理员</span>
                      <span className="text-slate-700">{wh.manager || '未设置'}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">位置</span>
                      <span className="text-slate-700">{wh.location || '-'}</span>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => openEditDialog(wh)}>
                      <Edit2 className="w-3 h-3 mr-1" />
                      编辑
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => setShowTransferDialog(true)}>
                      <ArrowLeftRight className="w-3 h-3 mr-1" />
                      调拨
                    </Button>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* 近期调拨记录 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">近期调拨记录</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>调拨单号</TableHead>
                <TableHead>物资名称</TableHead>
                <TableHead className="text-right">数量</TableHead>
                <TableHead>调出仓库</TableHead>
                <TableHead>调入仓库</TableHead>
                <TableHead>经办人</TableHead>
                <TableHead>日期</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {warehouseRecords.filter((r) => r.type === 'transfer').length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8 text-slate-400 text-sm">
                    暂无调拨记录
                  </TableCell>
                </TableRow>
              ) : (
                warehouseRecords
                  .filter((r) => r.type === 'transfer')
                  .slice(0, 10)
                  .map((r) => (
                    <TableRow key={r.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-600">{r.code}</TableCell>
                      <TableCell className="font-medium text-slate-800">{r.name}</TableCell>
                      <TableCell className="text-right font-mono text-sm text-slate-700">{r.qty}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.warehouse}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.targetWarehouse || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.person || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增/编辑仓库弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{editingWh ? '编辑仓库' : '新增仓库'}</span>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">仓库名称 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.name || ''}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="如：西药库"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">仓库编码 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.code || ''}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="如：XYK"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">仓库类型</Label>
                <Select
                  value={formData.type || '药品'}
                  onValueChange={(v) => setFormData({ ...formData, type: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="药品">药品</SelectItem>
                    <SelectItem value="耗材">耗材</SelectItem>
                    <SelectItem value="试剂">试剂</SelectItem>
                    <SelectItem value="器械">器械</SelectItem>
                    <SelectItem value="后勤">后勤</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">状态</Label>
                <Select
                  value={formData.status || '启用'}
                  onValueChange={(v: '启用' | '停用') => setFormData({ ...formData, status: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="启用">启用</SelectItem>
                    <SelectItem value="停用">停用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">仓库管理员</Label>
              <DoctorSelect
                value={formData.managerId || ''}
                onChange={(doc) => setFormData({ ...formData, manager: doc.name, managerId: doc.id })}
                placeholder="选择管理员"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">位置</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.location || ''}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  placeholder="如：住院楼1层"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">联系电话</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.phone || ''}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                value={formData.remark || ''}
                onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSave}>{editingWh ? '保存修改' : '创建仓库'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 库存调拨弹窗 */}
      <Dialog open={showTransferDialog} onOpenChange={setShowTransferDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>库存调拨</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={transferForm.name}
                onChange={(e) => setTransferForm({ ...transferForm, name: e.target.value })}
                placeholder="输入物资名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input
                  className="h-9 text-sm"
                  value={transferForm.spec}
                  onChange={(e) => setTransferForm({ ...transferForm, spec: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">数量</Label>
                  <Input
                    type="number"
                    className="h-9 text-sm"
                    value={transferForm.qty}
                    onChange={(e) => setTransferForm({ ...transferForm, qty: Number(e.target.value) })}
                    min={1}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">单位</Label>
                  <Input
                    className="h-9 text-sm"
                    value={transferForm.unit}
                    onChange={(e) => setTransferForm({ ...transferForm, unit: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">调出仓库</Label>
                <Select
                  value={transferForm.fromWarehouse}
                  onValueChange={(v) => setTransferForm({ ...transferForm, fromWarehouse: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.filter((w) => w.status === '启用').map((w) => (
                      <SelectItem key={w.id} value={w.name}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs">调入仓库</Label>
                <Select
                  value={transferForm.toWarehouse}
                  onValueChange={(v) => setTransferForm({ ...transferForm, toWarehouse: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue placeholder="选择" />
                  </SelectTrigger>
                  <SelectContent>
                    {warehouses.filter((w) => w.status === '启用').map((w) => (
                      <SelectItem key={w.id} value={w.name}>{w.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">经办人</Label>
              <DoctorSelect
                value={transferForm.personId || ''}
                onChange={(doc) => setTransferForm({ ...transferForm, person: doc.name, personId: doc.id })}
                placeholder="选择经办人"
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">调拨日期</Label>
              <Input
                type="date"
                className="h-9 text-sm"
                value={transferForm.date}
                onChange={(e) => setTransferForm({ ...transferForm, date: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowTransferDialog(false)}>取消</Button>
            <Button onClick={handleTransfer}>确认调拨</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
