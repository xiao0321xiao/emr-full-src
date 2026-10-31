import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Minus,
  Edit3,
  AlertTriangle,
  Package,
  Pill,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { Label } from '@client/src/components/ui/label';
import {
  getInventory,
  saveInventory,
  subscribeInventory,
  updateInventoryQty,
  type InventoryItem,
} from '@client/src/utils/pharmacy-data';

const STOCK_LOG_KEY = 'pis_inventory_logs';

interface StockLog {
  id: string;
  drugId: string;
  drugName: string;
  type: 'inbound' | 'outbound' | 'adjust' | 'loss';
  quantity: number;
  batchNo?: string;
  operator?: string;
  remark?: string;
  createdAt: string;
}

function getStatus(stock: number, threshold: number): '正常' | '不足' | '缺货' {
  if (stock <= 0) return '缺货';
  if (stock < threshold) return '不足';
  return '正常';
}

function formatCurrency(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00';
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

function formatQuantity(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0';
  if (Number.isInteger(value)) return value.toLocaleString('zh-CN');
  return value.toLocaleString('zh-CN', { maximumFractionDigits: 1 });
}

const statusColors: Record<string, string> = {
  正常: 'bg-emerald-100 text-emerald-600',
  不足: 'bg-amber-100 text-amber-600',
  缺货: 'bg-red-100 text-red-600',
};

export default function InventoryPage() {
  const [drugs, setDrugs] = useState<InventoryItem[]>(() => getInventory());
  const [statusFilter, setStatusFilter] = useState('全部');
  const [keyword, setKeyword] = useState('');
  const [logs, setLogs] = useState<StockLog[]>(() => {
    try {
      const raw = localStorage.getItem(STOCK_LOG_KEY);
      return raw ? (JSON.parse(raw) as StockLog[]) : [];
    } catch {
      return [];
    }
  });

  // 订阅共享库存数据变化
  useEffect(() => {
    const unsubscribe = subscribeInventory((updated) => {
      setDrugs(updated);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    localStorage.setItem(STOCK_LOG_KEY, JSON.stringify(logs));
  }, [logs]);

  // Dialog state
  const [dialogType, setDialogType] = useState<'inbound' | 'outbound' | 'adjust' | 'loss' | null>(null);
  const [selectedDrug, setSelectedDrug] = useState<InventoryItem | null>(null);
  const [formQty, setFormQty] = useState('');
  const [formBatch, setFormBatch] = useState('');
  const [formRemark, setFormRemark] = useState('');
  const [operator, setOperator] = useState(() => {
    try {
      const raw = localStorage.getItem('pis_current_staff');
      if (raw) return JSON.parse(raw).name || '';
    } catch { /* ignore */ }
    return '';
  });

  // Price adjust dialog
  const [priceDialogOpen, setPriceDialogOpen] = useState(false);
  const [priceDrug, setPriceDrug] = useState<InventoryItem | null>(null);
  const [priceInput, setPriceInput] = useState('');

  const filtered = useMemo(() => {
    return drugs.filter((drug) => {
      const status = getStatus(drug.quantity, drug.lowStockThreshold);
      if (statusFilter !== '全部' && status !== statusFilter) return false;
      if (keyword) {
        const kw = keyword.toLowerCase();
        if (
          !drug.drugName.toLowerCase().includes(kw) &&
          !drug.drugKey.toLowerCase().includes(kw) &&
          !(drug.specLabel || '').toLowerCase().includes(kw)
        )
          return false;
      }
      return true;
    });
  }, [drugs, statusFilter, keyword]);

  const stats = useMemo(() => {
    const total = drugs.length;
    let normal = 0;
    let low = 0;
    let out = 0;
    for (const d of drugs) {
      const s = getStatus(d.quantity, d.lowStockThreshold);
      if (s === '正常') normal++;
      else if (s === '不足') low++;
      else out++;
    }
    return { total, normal, low, out };
  }, [drugs]);

  const openDialog = (
    type: 'inbound' | 'outbound' | 'adjust' | 'loss',
    drug: InventoryItem,
  ) => {
    setDialogType(type);
    setSelectedDrug(drug);
    setFormQty('');
    setFormBatch('');
    setFormRemark('');
  };

  const handleConfirmStock = () => {
    if (!selectedDrug || !dialogType) return;
    const qty = Number(formQty);
    if (!qty || qty <= 0) {
      toast.error('请输入有效数量');
      return;
    }

    let logType: StockLog['type'] = 'inbound';
    let msg = '';

    switch (dialogType) {
      case 'inbound':
        logType = 'inbound';
        msg = '入库成功';
        updateInventoryQty(selectedDrug.drugKey, qty);
        break;
      case 'outbound':
        logType = 'outbound';
        msg = '出库成功';
        if (qty > selectedDrug.quantity) {
          toast.error('出库数量不能大于库存');
          return;
        }
        updateInventoryQty(selectedDrug.drugKey, -qty);
        break;
      case 'adjust':
        logType = 'adjust';
        msg = '调整成功';
        updateInventoryQty(selectedDrug.drugKey, qty - selectedDrug.quantity);
        break;
      case 'loss':
        logType = 'loss';
        msg = '报损成功';
        if (qty > selectedDrug.quantity) {
          toast.error('报损数量不能大于库存');
          return;
        }
        updateInventoryQty(selectedDrug.drugKey, -qty);
        break;
    }

    // 刷新本地 drugs（订阅会自动更新，但这里先保证状态）
    setDrugs(getInventory());

    // 写日志
    const log: StockLog = {
      id: 'LOG' + Date.now().toString(36).toUpperCase(),
      drugId: selectedDrug.id,
      drugName: selectedDrug.drugName,
      type: logType,
      quantity: qty,
      batchNo: formBatch || undefined,
      operator,
      remark: formRemark || undefined,
      createdAt: new Date().toISOString(),
    };
    setLogs((prev) => [log, ...prev].slice(0, 500));

    toast.success(msg);
    setDialogType(null);
    setSelectedDrug(null);
  };

  const openPriceDialog = (drug: InventoryItem) => {
    setPriceDrug(drug);
    setPriceInput(String(drug.unitPrice));
    setPriceDialogOpen(true);
  };

  const handlePriceAdjust = () => {
    if (!priceDrug) return;
    const price = Number(priceInput);
    if (isNaN(price) || price < 0) {
      toast.error('请输入有效价格');
      return;
    }
    const all = getInventory();
    const idx = all.findIndex((d) => d.id === priceDrug.id);
    if (idx !== -1) {
      all[idx] = { ...all[idx], unitPrice: price };
      saveInventory(all);
    }
    setDrugs(getInventory());
    toast.success('调价成功');
    setPriceDialogOpen(false);
    setPriceDrug(null);
  };

  const dialogTitle: Record<string, string> = {
    inbound: '药品入库',
    outbound: '药品出库',
    adjust: '库存调整',
    loss: '药品报损',
  };

  return (
    <div className="space-y-3">
      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索药品编码/名称/规格..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="库存状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="全部">全部状态</SelectItem>
            <SelectItem value="正常">正常</SelectItem>
            <SelectItem value="不足">库存不足</SelectItem>
            <SelectItem value="缺货">缺货</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="outline" className="gap-1">
          <Plus size={14} /> 入库
        </Button>
        <Button size="sm" variant="outline" className="gap-1">
          <Minus size={14} /> 出库
        </Button>
        <Button size="sm" variant="outline" className="gap-1">
          <Edit3 size={14} /> 调价
        </Button>
        <Button size="sm" variant="outline" className="gap-1 text-red-600">
          <AlertTriangle size={14} /> 报损
        </Button>
      </div>

      {/* 统计条 */}
      <div className="flex items-center gap-4 flex-wrap">
        <Badge className="bg-blue-100 text-blue-700 border-0 gap-1">
          <Package size={12} /> 总品种数：{stats.total}
        </Badge>
        <Badge className="bg-emerald-100 text-emerald-700 border-0">正常：{stats.normal}</Badge>
        <Badge className="bg-amber-100 text-amber-700 border-0">
          库存不足：{stats.low}
        </Badge>
        <Badge className="bg-red-100 text-red-700 border-0">缺货：{stats.out}</Badge>
      </div>

      <Tabs defaultValue="stock" className="w-full">
        <TabsList className="mb-2">
          <TabsTrigger value="stock">库存列表</TabsTrigger>
          <TabsTrigger value="logs">出入库记录</TabsTrigger>
        </TabsList>

        <TabsContent value="stock">
          {/* 库存列表 */}
          <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-xs text-slate-500">
                  <th className="text-left py-2.5 px-3 font-medium">药品编码</th>
                  <th className="text-left py-2.5 px-3 font-medium">药品名称</th>
                  <th className="text-left py-2.5 px-3 font-medium">规格</th>
                  <th className="text-left py-2.5 px-3 font-medium">厂家</th>
                  <th className="text-center py-2.5 px-3 font-medium">单位</th>
                  <th className="text-right py-2.5 px-3 font-medium whitespace-nowrap min-w-[100px]">
                    库存数量
                  </th>
                  <th className="text-right py-2.5 px-3 font-medium whitespace-nowrap min-w-[100px]">
                    安全库存
                  </th>
                  <th className="text-right py-2.5 px-3 font-medium whitespace-nowrap min-w-[100px]">
                    单价
                  </th>
                  <th className="text-center py-2.5 px-3 font-medium">库存状态</th>
                  <th className="text-center py-2.5 px-3 font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="py-16 text-center text-slate-400 text-sm">
                      暂无药品库存数据
                    </td>
                  </tr>
                ) : (
                  filtered.map((drug) => {
                    const status = getStatus(drug.quantity, drug.lowStockThreshold);
                    return (
                      <tr key={drug.id} className="border-b border-slate-50 hover:bg-slate-50">
                        <td className="py-2.5 px-3 font-mono text-xs text-slate-500">
                          {drug.drugKey}
                        </td>
                        <td className="py-2.5 px-3 text-slate-700 font-medium flex items-center gap-1.5">
                          <Pill size={14} className="text-blue-500" />
                          {drug.drugName}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 text-xs">
                          {drug.specLabel || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 text-xs">
                          {drug.manufacturer || '—'}
                        </td>
                        <td className="py-2.5 px-3 text-center text-slate-600">{drug.unit}</td>
                        <td
                          className={`py-2.5 px-3 text-right font-medium tabular-nums whitespace-nowrap ${
                            status === '缺货'
                              ? 'text-red-600'
                              : status === '不足'
                                ? 'text-amber-600'
                                : 'text-slate-700'
                          }`}
                        >
                          {formatQuantity(drug.quantity)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-400 text-xs tabular-nums whitespace-nowrap">
                          {formatQuantity(drug.lowStockThreshold)}
                        </td>
                        <td className="py-2.5 px-3 text-right text-slate-700 tabular-nums whitespace-nowrap">
                          ¥{formatCurrency(drug.unitPrice)}
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${statusColors[status]}`}
                          >
                            {status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => openDialog('inbound', drug)}
                              className="text-blue-600 text-xs hover:underline"
                            >
                              入库
                            </button>
                            <span className="text-slate-200">|</span>
                            <button
                              onClick={() => openPriceDialog(drug)}
                              className="text-amber-600 text-xs hover:underline"
                            >
                              调价
                            </button>
                            <span className="text-slate-200">|</span>
                            <button
                              onClick={() => openDialog('loss', drug)}
                              className="text-red-600 text-xs hover:underline"
                            >
                              报损
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="logs">
          <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr className="text-xs text-slate-500">
                  <th className="text-left py-2.5 px-3 font-medium">时间</th>
                  <th className="text-left py-2.5 px-3 font-medium">药品</th>
                  <th className="text-center py-2.5 px-3 font-medium">类型</th>
                  <th className="text-right py-2.5 px-3 font-medium">数量</th>
                  <th className="text-left py-2.5 px-3 font-medium">批号</th>
                  <th className="text-left py-2.5 px-3 font-medium">经办人</th>
                  <th className="text-left py-2.5 px-3 font-medium">备注</th>
                </tr>
              </thead>
              <tbody>
                {logs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-16 text-center text-slate-400 text-sm">
                      暂无出入库记录
                    </td>
                  </tr>
                ) : (
                  logs.map((log) => (
                    <tr key={log.id} className="border-b border-slate-50 hover:bg-slate-50">
                      <td className="py-2 px-3 text-xs text-slate-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-slate-700">{log.drugName}</td>
                      <td className="py-2 px-3 text-center">
                        {log.type === 'inbound' && (
                          <Badge className="bg-emerald-100 text-emerald-600 border-0">入库</Badge>
                        )}
                        {log.type === 'outbound' && (
                          <Badge className="bg-blue-100 text-blue-600 border-0">出库</Badge>
                        )}
                        {log.type === 'adjust' && (
                          <Badge className="bg-amber-100 text-amber-600 border-0">调整</Badge>
                        )}
                        {log.type === 'loss' && (
                          <Badge className="bg-red-100 text-red-600 border-0">报损</Badge>
                        )}
                      </td>
                      <td className="py-2 px-3 text-right font-medium">
                        {log.type === 'outbound' || log.type === 'loss' ? (
                          <span className="text-red-600">-{log.quantity}</span>
                        ) : log.type === 'inbound' ? (
                          <span className="text-emerald-600">+{log.quantity}</span>
                        ) : (
                          <span className="text-amber-600">{log.quantity}</span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-xs text-slate-500">
                        {log.batchNo || '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-600 text-xs">
                        {log.operator || '—'}
                      </td>
                      <td className="py-2 px-3 text-slate-500 text-xs">
                        {log.remark || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* 库存操作弹窗 */}
      <Dialog open={!!dialogType} onOpenChange={(open) => !open && setDialogType(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {dialogType === 'inbound' && <TrendingUp size={20} className="text-emerald-600" />}
              {(dialogType === 'outbound' || dialogType === 'loss') && (
                <TrendingDown size={20} className="text-red-600" />
              )}
              {dialogType === 'adjust' && <Edit3 size={20} className="text-amber-600" />}
              {dialogType ? dialogTitle[dialogType] : ''}
            </DialogTitle>
          </DialogHeader>
          {selectedDrug && (
            <div className="space-y-3 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="text-slate-700 font-medium">{selectedDrug.drugName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {selectedDrug.specLabel || '—'} · 当前库存：{selectedDrug.quantity}{' '}
                  {selectedDrug.unit}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>{dialogType === 'adjust' ? '调整后数量' : '数量'}</Label>
                  <Input
                    type="number"
                    className="h-9 mt-1"
                    value={formQty}
                    onChange={(e) => setFormQty(e.target.value)}
                    placeholder="请输入数量"
                  />
                </div>
                <div>
                  <Label>批号</Label>
                  <Input
                    className="h-9 mt-1"
                    value={formBatch}
                    onChange={(e) => setFormBatch(e.target.value)}
                    placeholder="可选"
                  />
                </div>
              </div>
              <div>
                <Label>备注</Label>
                <Input
                  className="h-9 mt-1"
                  value={formRemark}
                  onChange={(e) => setFormRemark(e.target.value)}
                  placeholder="请输入备注（可选）"
                />
              </div>
              <div>
                <Label>经办人</Label>
                <Input
                  className="h-9 mt-1"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                  placeholder="请输入经办人"
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogType(null)}>
              取消
            </Button>
            <Button variant="default" onClick={handleConfirmStock}>
              确认{dialogType ? dialogTitle[dialogType].slice(2) : ''}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 调价弹窗 */}
      <Dialog open={priceDialogOpen} onOpenChange={setPriceDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>药品调价</DialogTitle>
          </DialogHeader>
          {priceDrug && (
            <div className="space-y-3 text-sm">
              <div className="bg-slate-50 rounded-lg p-3">
                <div className="text-slate-700 font-medium">{priceDrug.drugName}</div>
                <div className="text-xs text-slate-500 mt-1">
                  {priceDrug.specLabel || '—'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>原单价</Label>
                  <div className="h-9 mt-1 flex items-center text-slate-500">
                    ¥{formatCurrency(priceDrug.unitPrice)}
                  </div>
                </div>
                <div>
                  <Label>新单价（元）</Label>
                  <Input
                    type="number"
                    className="h-9 mt-1"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                  />
                </div>
              </div>
              <div>
                <Label>经办人</Label>
                <Input
                  className="h-9 mt-1"
                  value={operator}
                  onChange={(e) => setOperator(e.target.value)}
                />
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setPriceDialogOpen(false)}>
              取消
            </Button>
            <Button variant="default" onClick={handlePriceAdjust}>
              确认调价
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
