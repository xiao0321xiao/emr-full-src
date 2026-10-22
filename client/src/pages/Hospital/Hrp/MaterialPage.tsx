import { useState, useMemo, useEffect } from 'react';
import {
  Package,
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  ArrowLeftRight,
  Search,
  Filter,
  Plus,
  Download,
  TrendingDown,
  TrendingUp,
  Trash2,
  Pencil,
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
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import { useHrpStorage, genId, exportToCSV } from './storage';
import type { InventoryItem, WarehouseRecord } from './storage';

const CATEGORIES = ['药品类', '耗材类', '试剂类', '器械类', '办公用品', '后勤物资'];
const WAREHOUSES = ['西药库', '中药库', '耗材库', '试剂库', '总务库'];

const SEED_INVENTORY: InventoryItem[] = [
  { id: 'seed1', code: 'M001', name: '一次性医用口罩', spec: '17.5cm×9.5cm', unit: '个', category: '耗材类', warehouse: '耗材库', stock: 5000, safety: 1000, price: 0.85, supplier: '某医疗器械公司' },
  { id: 'seed2', code: 'M002', name: '一次性注射器', spec: '5ml', unit: '支', category: '耗材类', warehouse: '耗材库', stock: 2800, safety: 500, price: 1.20, supplier: '某医疗器械公司' },
  { id: 'seed3', code: 'M003', name: '一次性输液器', spec: '0.7mm', unit: '套', category: '耗材类', warehouse: '耗材库', stock: 1500, safety: 300, price: 3.50, supplier: '某医疗器械公司' },
  { id: 'seed4', code: 'M004', name: '无菌纱布', spec: '8cm×10cm', unit: '包', category: '耗材类', warehouse: '耗材库', stock: 800, safety: 200, price: 5.80, supplier: '某医疗器械公司' },
  { id: 'seed5', code: 'M005', name: '一次性手套', spec: 'M号 无粉', unit: '副', category: '耗材类', warehouse: '耗材库', stock: 3200, safety: 800, price: 0.65, supplier: '某医疗器械公司' },
  { id: 'seed6', code: 'M006', name: '医用酒精', spec: '75% 500ml', unit: '瓶', category: '耗材类', warehouse: '耗材库', stock: 450, safety: 100, price: 8.50, supplier: '某医疗器械公司' },
  { id: 'seed7', code: 'M007', name: '血常规试剂', spec: '100测试/盒', unit: '盒', category: '试剂类', warehouse: '试剂库', stock: 25, safety: 10, price: 1200.00, supplier: '某生物科技公司' },
  { id: 'seed8', code: 'M008', name: '生化试剂', spec: '肝功能组合', unit: '盒', category: '试剂类', warehouse: '试剂库', stock: 15, safety: 5, price: 2800.00, supplier: '某生物科技公司' },
  { id: 'seed9', code: 'M009', name: '一次性手术衣', spec: '标准型', unit: '件', category: '耗材类', warehouse: '耗材库', stock: 200, safety: 50, price: 25.00, supplier: '某医疗器械公司' },
  { id: 'seed10', code: 'M010', name: '打印纸', spec: 'A4 70g', unit: '包', category: '办公用品', warehouse: '总务库', stock: 60, safety: 20, price: 22.00, supplier: '某办公用品公司' },
  { id: 'seed11', code: 'M011', name: '医用棉签', spec: '10cm 50支/包', unit: '包', category: '耗材类', warehouse: '耗材库', stock: 1200, safety: 300, price: 2.50, supplier: '某医疗器械公司' },
  { id: 'seed12', code: 'M012', name: '血压计袖带', spec: '成人标准', unit: '个', category: '器械类', warehouse: '耗材库', stock: 30, safety: 10, price: 85.00, supplier: '某医疗器械公司' },
];

export default function MaterialPage() {
  const [inventory, setInventory] = useHrpStorage<InventoryItem[]>('inventory', []);
  const [warehouseRecords, setWarehouseRecords] = useHrpStorage<WarehouseRecord[]>('warehouse_records', []);

  // 初始种子数据
  useEffect(() => {
    if (inventory.length === 0) {
      setInventory(SEED_INVENTORY);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const [activeTab, setActiveTab] = useState('inventory');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [showDialog, setShowDialog] = useState(false);
  const [recordType, setRecordType] = useState<'in' | 'out' | 'transfer'>('in');
  const [recordForm, setRecordForm] = useState({
    name: '',
    spec: '',
    qty: 1,
    unit: '个',
    batchNo: '',
    warehouse: WAREHOUSES[0],
    targetWarehouse: WAREHOUSES[1],
    person: '',
    personId: '',
    date: new Date().toISOString().slice(0, 10),
    remark: '',
  });

  const totalValue = inventory.reduce((s, i) => s + i.stock * i.price, 0);
  const lowStockCount = inventory.filter((i) => i.stock < i.safety).length;
  const totalItems = inventory.length;

  const filteredInventory = useMemo(() => inventory.filter((item) => {
    if (searchKeyword && !item.name.includes(searchKeyword) && !item.code.includes(searchKeyword)) return false;
    if (categoryFilter !== '全部' && item.category !== categoryFilter) return false;
    return true;
  }), [inventory, searchKeyword, categoryFilter]);

  const inRecords = warehouseRecords.filter((r) => r.type === 'in');
  const outRecords = warehouseRecords.filter((r) => r.type === 'out');
  const transferRecords = warehouseRecords.filter((r) => r.type === 'transfer');

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const openRecordDialog = (type: 'in' | 'out' | 'transfer') => {
    setRecordType(type);
    setRecordForm({
      name: '',
      spec: '',
      qty: 1,
      unit: '个',
      batchNo: '',
      warehouse: WAREHOUSES[0],
      targetWarehouse: WAREHOUSES[1],
      person: '',
      personId: '',
      date: new Date().toISOString().slice(0, 10),
      remark: '',
    });
    setShowDialog(true);
  };

  const handleRecordSubmit = () => {
    if (!recordForm.name.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    if (recordForm.qty <= 0) {
      toast.error('数量必须大于0');
      return;
    }

    const record: WarehouseRecord = {
      id: genId('WH'),
      code: recordType === 'in' ? `RK${Date.now()}` : recordType === 'out' ? `CK${Date.now()}` : `DB${Date.now()}`,
      type: recordType,
      name: recordForm.name,
      spec: recordForm.spec,
      qty: recordForm.qty,
      unit: recordForm.unit,
      batchNo: recordForm.batchNo,
      warehouse: recordForm.warehouse,
      targetWarehouse: recordForm.targetWarehouse,
      person: recordForm.person,
      personId: recordForm.personId,
      date: recordForm.date,
      remark: recordForm.remark,
    };

    setWarehouseRecords([record, ...warehouseRecords]);

    // 同步更新库存
    setInventory((prev) => {
      const next = [...prev];
      const idx = next.findIndex((i) => i.name === recordForm.name && i.warehouse === recordForm.warehouse);

      if (recordType === 'in') {
        if (idx >= 0) {
          next[idx] = { ...next[idx], stock: next[idx].stock + recordForm.qty };
        } else {
          next.unshift({
            id: genId('INV'),
            code: `M${Date.now().toString(36).toUpperCase()}`,
            name: recordForm.name,
            spec: recordForm.spec,
            unit: recordForm.unit,
            category: '耗材类',
            warehouse: recordForm.warehouse,
            stock: recordForm.qty,
            safety: 10,
            price: 0,
            supplier: '待录入',
          });
        }
      } else if (recordType === 'out') {
        if (idx >= 0) {
          next[idx] = { ...next[idx], stock: Math.max(0, next[idx].stock - recordForm.qty) };
        }
      } else if (recordType === 'transfer') {
        // 调出
        if (idx >= 0) {
          next[idx] = { ...next[idx], stock: Math.max(0, next[idx].stock - recordForm.qty) };
        }
        // 调入
        const targetIdx = next.findIndex(
          (i) => i.name === recordForm.name && i.warehouse === recordForm.targetWarehouse
        );
        if (targetIdx >= 0) {
          next[targetIdx] = { ...next[targetIdx], stock: next[targetIdx].stock + recordForm.qty };
        }
      }
      return next;
    });

    toast.success(
      recordType === 'in' ? '入库登记成功' : recordType === 'out' ? '出库登记成功' : '调拨成功'
    );
    setShowDialog(false);
  };

  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleDelete = (id: string) => {
    setDeleteConfirm(id);
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    setInventory((prev) => prev.filter((i: InventoryItem) => i.id !== deleteConfirm));
    setDeleteConfirm(null);
    toast.success('物资已删除');
  };

  const handleExportInventory = () => {
    if (filteredInventory.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['物资编号', '物资名称', '规格', '单位', '分类', '仓库', '库存数量', '安全库存', '单价', '供应商'];
    const rows = filteredInventory.map((i) => [
      i.code,
      i.name,
      i.spec,
      i.unit,
      i.category,
      i.warehouse,
      i.stock,
      i.safety,
      i.price.toFixed(2),
      i.supplier,
    ]);
    exportToCSV(`物资库存_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  const typeColors: Record<string, string> = {
    in: 'bg-emerald-100 text-emerald-700',
    out: 'bg-amber-100 text-amber-700',
    transfer: 'bg-blue-100 text-blue-700',
  };

  const typeLabels: Record<string, string> = {
    in: '入库',
    out: '出库',
    transfer: '调拨',
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">物资管理</h1>
            <p className="text-sm text-slate-500">库存管理 · 出入库登记 · 库存预警</p>
          </div>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-cyan-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Package className="w-4 h-4 text-cyan-500" />
              物资种类
            </div>
            <div className="text-2xl font-bold text-cyan-600 mt-1">{totalItems}</div>
            <div className="text-xs text-slate-400 mt-1">库存总值 {formatMoney(totalValue)}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              低库存预警
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{lowStockCount}</div>
            <div className="text-xs text-slate-400 mt-1">需及时补货</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ArrowDownCircle className="w-4 h-4 text-emerald-500" />
              本月入库
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{inRecords.length}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingUp size={12} className="text-emerald-500" /> 较上月
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ArrowUpCircle className="w-4 h-4 text-amber-500" />
              本月出库
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{outRecords.length}</div>
            <div className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <TrendingDown size={12} className="text-emerald-500" /> 较上月
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-0">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <div className="px-4 pt-3 border-b border-slate-200 flex items-center justify-between">
              <TabsList>
                <TabsTrigger value="inventory">库存总览</TabsTrigger>
                <TabsTrigger value="inout">出入库记录</TabsTrigger>
                <TabsTrigger value="low">低库存预警</TabsTrigger>
              </TabsList>
              {activeTab === 'inventory' && (
                <div className="flex items-center gap-2 pb-2">
                  <Button variant="outline" size="sm" onClick={handleExportInventory}>
                    <Download className="w-4 h-4 mr-1" />
                    导出
                  </Button>
                  <Button size="sm" onClick={() => openRecordDialog('in')}>
                    <Plus className="w-4 h-4 mr-1" />
                    入库登记
                  </Button>
                </div>
              )}
              {activeTab === 'inout' && (
                <div className="flex items-center gap-2 pb-2">
                  <Button variant="outline" size="sm" onClick={() => openRecordDialog('transfer')}>
                    <ArrowLeftRight className="w-4 h-4 mr-1" />
                    库存调拨
                  </Button>
                  <Button size="sm" onClick={() => openRecordDialog('out')}>
                    <ArrowUpCircle className="w-4 h-4 mr-1" />
                    出库登记
                  </Button>
                </div>
              )}
            </div>

            {/* 库存总览 */}
            <TabsContent value="inventory" className="p-0 pt-0 m-0">
              <div className="px-4 py-3 flex items-center gap-3 flex-wrap border-b border-slate-100">
                <div className="relative flex-1 min-w-[200px] max-w-md">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    placeholder="搜索物资名称/编号"
                    className="pl-8 text-sm h-9"
                    value={searchKeyword}
                    onChange={(e) => setSearchKeyword(e.target.value)}
                  />
                </div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger className="w-28 h-9 text-sm">
                    <SelectValue placeholder="分类" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="全部">全部分类</SelectItem>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="w-4 h-4 mr-1" />
                  筛选
                </Button>
              </div>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>物资名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>分类</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead className="text-center">库存数量</TableHead>
                      <TableHead className="text-right">单价</TableHead>
                      <TableHead className="text-right">金额</TableHead>
                      <TableHead>生产厂家</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredInventory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                          暂无库存数据，点击右上角"入库登记"开始
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredInventory.slice(0, 20).map((item) => (
                        <TableRow key={item.id} className="hover:bg-slate-50">
                          <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                          <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className="text-xs">{item.category}</Badge>
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{item.unit}</TableCell>
                          <TableCell className="text-center text-sm text-slate-700">{item.stock.toLocaleString()}</TableCell>
                          <TableCell className="text-right text-sm text-slate-700 font-mono">¥{item.price.toFixed(2)}</TableCell>
                          <TableCell className="text-right text-sm font-medium text-slate-800 font-mono">
                            ¥{(item.stock * item.price).toLocaleString()}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{item.supplier || '-'}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-amber-600 hover:text-amber-700"
                                aria-label={`编辑 ${item.name}`}
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="h-7 px-2 text-red-500 hover:text-red-600 hover:bg-red-50"
                                onClick={() => handleDelete(item.id)}
                                aria-label={`删除 ${item.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* 出入库记录 */}
            <TabsContent value="inout" className="p-0 pt-0 m-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>单号</TableHead>
                      <TableHead>类型</TableHead>
                      <TableHead>物资名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead className="text-right">数量</TableHead>
                      <TableHead>仓库</TableHead>
                      <TableHead>经办人</TableHead>
                      <TableHead>日期</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {warehouseRecords.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                          暂无出入库记录
                        </TableCell>
                      </TableRow>
                    ) : (
                      warehouseRecords.map((r) => (
                        <TableRow key={r.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-600">{r.code}</TableCell>
                          <TableCell>
                            <Badge variant="outline" className={`text-xs ${typeColors[r.type]}`}>
                              {typeLabels[r.type]}
                            </Badge>
                          </TableCell>
                          <TableCell className="font-medium text-slate-800">{r.name}</TableCell>
                          <TableCell className="text-sm text-slate-600">{r.spec}</TableCell>
                          <TableCell className="text-right font-mono text-sm text-slate-700">
                            {r.qty}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">
                            {r.type === 'transfer' ? `${r.warehouse} → ${r.targetWarehouse}` : r.warehouse}
                          </TableCell>
                          <TableCell className="text-sm text-slate-600">{r.person || '-'}</TableCell>
                          <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* 低库存预警 */}
            <TabsContent value="low" className="p-0 pt-0 m-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>物资编号</TableHead>
                      <TableHead>物资名称</TableHead>
                      <TableHead>规格</TableHead>
                      <TableHead>分类</TableHead>
                      <TableHead>仓库</TableHead>
                      <TableHead className="text-right">当前库存</TableHead>
                      <TableHead className="text-right">安全库存</TableHead>
                      <TableHead className="text-right">缺口</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {inventory.filter((i) => i.stock < i.safety).length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center py-12 text-slate-400 text-sm">
                          暂无低库存预警
                        </TableCell>
                      </TableRow>
                    ) : (
                      inventory
                        .filter((i) => i.stock < i.safety)
                        .map((item) => (
                          <TableRow key={item.id} className="hover:bg-red-50/30">
                            <TableCell className="font-mono text-xs text-slate-600">{item.code}</TableCell>
                            <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                            <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>
                            <TableCell>
                              <Badge variant="outline" className="text-xs">{item.category}</Badge>
                            </TableCell>
                            <TableCell className="text-sm text-slate-600">{item.warehouse}</TableCell>
                            <TableCell className="text-right font-mono text-sm text-red-600 font-medium">
                              {item.stock}
                            </TableCell>
                            <TableCell className="text-right text-sm text-slate-500">{item.safety}</TableCell>
                            <TableCell className="text-right font-mono text-sm text-red-600">
                              {item.safety - item.stock}
                            </TableCell>
                          </TableRow>
                        ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 出入库弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {recordType === 'in' ? '入库登记' : recordType === 'out' ? '出库登记' : '库存调拨'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={recordForm.name}
                onChange={(e) => setRecordForm({ ...recordForm, name: e.target.value })}
                placeholder="输入物资名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input
                  className="h-9 text-sm"
                  value={recordForm.spec}
                  onChange={(e) => setRecordForm({ ...recordForm, spec: e.target.value })}
                  placeholder="规格型号"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1">
                  <Label className="text-xs">数量</Label>
                  <Input
                    type="number"
                    className="h-9 text-sm"
                    value={recordForm.qty}
                    onChange={(e) => setRecordForm({ ...recordForm, qty: Number(e.target.value) })}
                    min={1}
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">单位</Label>
                  <Input
                    className="h-9 text-sm"
                    value={recordForm.unit}
                    onChange={(e) => setRecordForm({ ...recordForm, unit: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">批号</Label>
                <Input
                  className="h-9 text-sm"
                  value={recordForm.batchNo}
                  onChange={(e) => setRecordForm({ ...recordForm, batchNo: e.target.value })}
                  placeholder="批次号"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">日期</Label>
                <Input
                  type="date"
                  className="h-9 text-sm"
                  value={recordForm.date}
                  onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">
                  {recordType === 'transfer' ? '调出仓库' : '仓库'}
                </Label>
                <Select
                  value={recordForm.warehouse}
                  onValueChange={(v) => setRecordForm({ ...recordForm, warehouse: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {WAREHOUSES.map((w) => (
                      <SelectItem key={w} value={w}>{w}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {recordType === 'transfer' && (
                <div className="space-y-1">
                  <Label className="text-xs">调入仓库</Label>
                  <Select
                    value={recordForm.targetWarehouse}
                    onValueChange={(v) => setRecordForm({ ...recordForm, targetWarehouse: v })}
                  >
                    <SelectTrigger className="h-9 text-sm">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {WAREHOUSES.map((w) => (
                        <SelectItem key={w} value={w}>{w}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <div className="space-y-1">
              <Label className="text-xs">经办人</Label>
              <DoctorSelect
                value={recordForm.personId || ''}
                onChange={(doc) => setRecordForm({ ...recordForm, person: doc.name, personId: doc.id })}
                placeholder="选择经办人"
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleRecordSubmit}>确认提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      {/* 删除确认弹窗 */}
      <Dialog open={!!deleteConfirm} onOpenChange={(open) => !open && setDeleteConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-red-500" />
              确认删除
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            <p className="text-sm text-slate-600">
              确定要删除该物资吗？删除后无法恢复。
            </p>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteConfirm(null)}>
              取消
            </Button>
            <Button variant="destructive" onClick={confirmDelete}>
              确认删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
