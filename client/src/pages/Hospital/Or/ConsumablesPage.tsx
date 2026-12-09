import { useState, useMemo, useEffect, useRef } from 'react';
import { getOrConsumables, saveOrConsumables } from '@client/src/api/his';
import {
  Package,
  Plus,
  Search,
  Filter,
  ArrowUpCircle,
  ArrowDownCircle,
  ClipboardList,
  ShoppingCart,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { SearchableSelect } from '@client/src/components/SearchableSelect';
import { DoctorSelect } from '@client/src/components/selectors/DoctorSelect';
import type { Doctor } from '@client/src/data/doctors';

interface Consumable {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  stock: number;
  safety: number;
  price: number;
  batchNo?: string;
}

interface PurchaseOrder {
  id: string;
  material: string;
  quantity: number;
  applicant: string;
  applicantId?: string;
  date: string;
  status: '待审批' | '已审批' | '已入库' | '已驳回';
  reason?: string;
}

interface OutboundRecord {
  id: string;
  material: string;
  quantity: number;
  receiver: string;
  room: string;
  date: string;
}

interface MaterialNameOption {
  id: string;
  name: string;
}

const PURCHASE_ORDERS: PurchaseOrder[] = [];

function getStatus(stock: number, safety: number): 'normal' | 'insufficient' | 'shortage' | 'critical' {
  if (stock === 0) return 'critical';
  if (stock < safety * 0.3) return 'critical';
  if (stock < safety * 0.6) return 'shortage';
  if (stock < safety) return 'insufficient';
  return 'normal';
}

export default function ConsumablesPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [showInboundDialog, setShowInboundDialog] = useState(false);
  const [showOutboundDialog, setShowOutboundDialog] = useState(false);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<Consumable | null>(null);
  const [showOrderDetailDialog, setShowOrderDetailDialog] = useState<PurchaseOrder | null>(null);
  const [showStocktakeDialog, setShowStocktakeDialog] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [consumables, setConsumablesState] = useState<Consumable[]>([]);
  const [purchaseOrders, setPurchaseOrdersState] = useState<PurchaseOrder[]>(PURCHASE_ORDERS);
  const [outboundRecords, setOutboundRecordsState] = useState<OutboundRecord[]>([]);
  const consumablesRef = useRef<Consumable[]>([]);
  const purchaseOrdersRef = useRef<PurchaseOrder[]>(PURCHASE_ORDERS);
  const outboundRecordsRef = useRef<OutboundRecord[]>([]);

  const persistOrConsumables = async (
    nextConsumables: Consumable[],
    nextOrders: PurchaseOrder[],
    nextOutbound: OutboundRecord[],
  ) => {
    try {
      await saveOrConsumables({
        consumables: nextConsumables as unknown as Record<string, unknown>[],
        purchaseOrders: nextOrders as unknown as Record<string, unknown>[],
        outboundRecords: nextOutbound as unknown as Record<string, unknown>[],
      });
    } catch {
      toast.error('手术耗材数据保存失败');
    }
  };

  const setConsumables = (value: Consumable[] | ((prev: Consumable[]) => Consumable[])) => {
    setConsumablesState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      consumablesRef.current = next;
      void persistOrConsumables(next, purchaseOrdersRef.current, outboundRecordsRef.current);
      return next;
    });
  };

  const setPurchaseOrders = (value: PurchaseOrder[] | ((prev: PurchaseOrder[]) => PurchaseOrder[])) => {
    setPurchaseOrdersState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      purchaseOrdersRef.current = next;
      void persistOrConsumables(consumablesRef.current, next, outboundRecordsRef.current);
      return next;
    });
  };

  const setOutboundRecords = (value: OutboundRecord[] | ((prev: OutboundRecord[]) => OutboundRecord[])) => {
    setOutboundRecordsState((prev) => {
      const next = typeof value === 'function' ? value(prev) : value;
      outboundRecordsRef.current = next;
      void persistOrConsumables(consumablesRef.current, purchaseOrdersRef.current, next);
      return next;
    });
  };

  useEffect(() => {
    let cancelled = false;
    getOrConsumables()
      .then((data) => {
        if (cancelled) return;
        const nextConsumables = Array.isArray(data?.consumables) ? (data.consumables as unknown as Consumable[]) : [];
        const nextOrders = Array.isArray(data?.purchaseOrders) ? (data.purchaseOrders as unknown as PurchaseOrder[]) : [];
        const nextOutbound = Array.isArray(data?.outboundRecords) ? (data.outboundRecords as unknown as OutboundRecord[]) : [];
        consumablesRef.current = nextConsumables;
        purchaseOrdersRef.current = nextOrders;
        outboundRecordsRef.current = nextOutbound;
        setConsumablesState(nextConsumables);
        setPurchaseOrdersState(nextOrders);
        setOutboundRecordsState(nextOutbound);
      })
      .catch(() => {
        if (!cancelled) toast.error('手术耗材数据加载失败');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 耗材名称候选列表（已入库 + 采购单中的耗材名称）
  const materialNameOptions = useMemo(() => {
    const fromStock = consumables.map((c) => ({ id: c.id, name: c.name }));
    const fromOrders = purchaseOrders.map((o, i) => ({ id: `po-${i}`, name: o.material }));
    const all = [...fromStock, ...fromOrders];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  }, [consumables, purchaseOrders]);

  // 入库表单状态
  const [inboundForm, setInboundForm] = useState({
    material: '',
    materialId: '',
    spec: '',
    unit: '个',
    qty: '',
    price: '',
    batchNo: '',
    operator: '',
  });

  // 出库表单状态
  const [outboundForm, setOutboundForm] = useState({
    materialId: '',
    material: '',
    qty: '',
    room: 'OR-01',
    receiver: '',
    receiverId: '',
  });

  // 采购申请表单状态
  const [purchaseForm, setPurchaseForm] = useState({
    material: '',
    materialId: '',
    qty: '',
    reason: '库存不足',
    applicant: '',
    applicantId: '',
  });

  const filtered = consumables.filter((item) => {
    if (searchText && !item.name.includes(searchText) && !item.code.includes(searchText)) return false;
    const status = getStatus(item.stock, item.safety);
    if (statusFilter !== 'all' && status !== statusFilter) return false;
    return true;
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'normal':
        return <Badge className="text-xs bg-emerald-500">正常</Badge>;
      case 'insufficient':
        return <Badge className="text-xs bg-amber-500">不足</Badge>;
      case 'shortage':
        return <Badge className="text-xs bg-orange-500">紧缺</Badge>;
      case 'critical':
        return <Badge className="text-xs bg-red-500">紧急</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">未知</Badge>;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-emerald-600';
      case 'insufficient': return 'text-amber-600';
      case 'shortage': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-slate-600';
    }
  };

  const lowStockCount = consumables.filter((c) => getStatus(c.stock, c.safety) !== 'normal').length;
  const totalValue = consumables.reduce((sum, c) => sum + c.stock * c.price, 0);

  // 入库
  const handleInbound = () => {
    const qty = Number(inboundForm.qty);
    const price = Number(inboundForm.price);
    if (!inboundForm.material.trim()) {
      toast.error('请选择或输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的入库数量');
      return;
    }

    const name = inboundForm.material.trim();
    const existing = consumables.find((c) => c.name === name && c.spec === inboundForm.spec);

    if (existing) {
      // 更新已有物资
      setConsumables((prev) =>
        prev.map((c) =>
          c.id === existing.id
            ? { ...c, stock: c.stock + qty, price: price || c.price, batchNo: inboundForm.batchNo || c.batchNo }
            : c
        )
      );
    } else {
      // 新增物资
      const newItem: Consumable = {
        id: `C${Date.now()}`,
        code: `HC-${String(consumables.length + 1).padStart(3, '0')}`,
        name,
        spec: inboundForm.spec || '-',
        unit: inboundForm.unit || '个',
        stock: qty,
        safety: 10,
        price: price || 0,
        batchNo: inboundForm.batchNo,
      };
      setConsumables((prev) => [...prev, newItem]);
    }

    toast.success(`已入库 ${name} x ${qty} ${inboundForm.unit}`);
    setShowInboundDialog(false);
    setInboundForm({ material: '', materialId: '', spec: '', unit: '个', qty: '', price: '', batchNo: '', operator: '' });
  };

  // 出库
  const handleOutbound = () => {
    const qty = Number(outboundForm.qty);
    if (!outboundForm.materialId) {
      toast.error('请选择耗材');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的出库数量');
      return;
    }

    const item = consumables.find((c) => c.id === outboundForm.materialId);
    if (!item) {
      toast.error('耗材不存在');
      return;
    }
    if (item.stock < qty) {
      toast.error(`库存不足，当前库存：${item.stock}`);
      return;
    }

    setConsumables((prev) =>
      prev.map((c) => (c.id === item.id ? { ...c, stock: c.stock - qty } : c))
    );

    const record: OutboundRecord = {
      id: `OUT${Date.now()}`,
      material: item.name,
      quantity: qty,
      receiver: outboundForm.receiver,
      room: outboundForm.room,
      date: new Date().toLocaleString('zh-CN'),
    };
    setOutboundRecords((prev) => [record, ...prev]);

    toast.success(`已出库 ${item.name} x ${qty}`);
    setShowOutboundDialog(false);
    setOutboundForm({ materialId: '', material: '', qty: '', room: 'OR-01', receiver: '', receiverId: '' });
  };

  // 采购申请
  const handlePurchaseSubmit = () => {
    const qty = Number(purchaseForm.qty);
    if (!purchaseForm.material.trim()) {
      toast.error('请选择或输入物资名称');
      return;
    }
    if (!qty || qty <= 0) {
      toast.error('请输入有效的申请数量');
      return;
    }
    if (!purchaseForm.applicant.trim()) {
      toast.error('请选择申请人');
      return;
    }

    const newOrder: PurchaseOrder = {
      id: `PO-${new Date().getFullYear()}-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      material: purchaseForm.material.trim(),
      quantity: qty,
      applicant: purchaseForm.applicant,
      applicantId: purchaseForm.applicantId,
      date: new Date().toISOString().split('T')[0],
      status: '待审批',
      reason: purchaseForm.reason,
    };
    setPurchaseOrders((prev) => [newOrder, ...prev]);
    toast.success('采购申请已提交');
    setShowPurchaseDialog(false);
    setPurchaseForm({ material: '', materialId: '', qty: '', reason: '库存不足', applicant: '', applicantId: '' });
  };

  // 盘点
  const handleStocktake = () => {
    setShowStocktakeDialog(true);
  };

  const currentStockItem = consumables.find((c) => c.id === outboundForm.materialId);

  // 物资名称 Select (typed wrapper)
  const MaterialNameSelect = SearchableSelect as unknown as React.FC<{
    items: MaterialNameOption[];
    value: string;
    onChange: (v: MaterialNameOption | MaterialNameOption[]) => void;
    searchKeys: (keyof MaterialNameOption)[];
    labelKey: keyof MaterialNameOption;
    valueKey: keyof MaterialNameOption;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
  }>;

  // 耗材 Select (typed wrapper)
  const ConsumableSelect = SearchableSelect as unknown as React.FC<{
    items: Consumable[];
    value: string;
    onChange: (v: Consumable | Consumable[]) => void;
    searchKeys: (keyof Consumable)[];
    labelKey: keyof Consumable;
    valueKey: keyof Consumable;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
  }>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">耗材管理</h1>
            <p className="text-sm text-slate-500">手术室耗材库存 · 出入库管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowOutboundDialog(true)}>
            <ArrowDownCircle className="w-4 h-4 mr-1" />
            出库
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowInboundDialog(true)}>
            <ArrowUpCircle className="w-4 h-4 mr-1" />
            入库
          </Button>
          <Button size="sm" onClick={() => setShowPurchaseDialog(true)}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            采购申请
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">耗材种类</div>
            <div className="text-2xl font-bold text-slate-800">{consumables.length}</div>
            <div className="text-xs text-slate-400 mt-1">手术室耗材</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">库存总金额</div>
            <div className="text-2xl font-bold text-slate-800">¥{(totalValue / 10000).toFixed(1)}万</div>
            <div className="text-xs text-slate-400 mt-1">库存估值</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">库存预警</div>
            <div className="text-2xl font-bold text-amber-600">{lowStockCount}</div>
            <div className="text-xs text-slate-400 mt-1">低于安全库存</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">待审批采购</div>
            <div className="text-2xl font-bold text-blue-600">
              {purchaseOrders.filter((p) => p.status === '待审批').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">采购申请单</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory">库存列表</TabsTrigger>
          <TabsTrigger value="purchase">采购申请</TabsTrigger>
          <TabsTrigger value="outbound">出库记录</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4">
          {/* 筛选栏 */}
          <Card className="overflow-hidden mb-4">
            <CardContent className="p-4 flex items-center gap-4 flex-wrap">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-slate-400" />
                <span className="text-sm text-slate-600">库存状态：</span>
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-8 w-28 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部</SelectItem>
                    <SelectItem value="normal">正常</SelectItem>
                    <SelectItem value="insufficient">不足</SelectItem>
                    <SelectItem value="shortage">紧缺</SelectItem>
                    <SelectItem value="critical">紧急</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 ml-auto">
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
                  <Input
                    className="h-8 w-56 text-sm pl-8"
                    placeholder="搜索耗材名称/编码..."
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                </div>
                <Button variant="outline" size="sm" onClick={handleStocktake}>
                  <ClipboardList className="w-4 h-4 mr-1" />
                  盘点
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* 库存列表 */}
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>物资编码</TableHead>
                    <TableHead>名称</TableHead>
                    <TableHead>规格</TableHead>
                    <TableHead className="text-center">单位</TableHead>
                    <TableHead className="text-right">库存数量</TableHead>
                    <TableHead className="text-right">安全库存</TableHead>
                    <TableHead className="text-right">单价</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead className="text-center">库存状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-8 text-slate-400">
                        <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无耗材数据，点击「入库」添加
                      </TableCell>
                    </TableRow>
                  )}
                  {filtered.map((item) => {
                    const status = getStatus(item.stock, item.safety);
                    return (
                      <TableRow key={item.id} className="hover:bg-slate-50">
                        <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                        <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                        <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>
                        <TableCell className="text-center text-sm text-slate-600">{item.unit}</TableCell>
                        <TableCell className={`text-right font-medium ${getStatusColor(status)}`}>
                          {item.stock}
                        </TableCell>
                        <TableCell className="text-right text-slate-500">{item.safety}</TableCell>
                        <TableCell className="text-right text-slate-600">¥{item.price.toLocaleString()}</TableCell>
                        <TableCell className="text-right text-slate-700">
                          ¥{(item.stock * item.price).toLocaleString()}
                        </TableCell>
                        <TableCell className="text-center">{getStatusBadge(status)}</TableCell>
                        <TableCell className="text-right">
                          <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(item)}>
                            <Eye className="w-3 h-3 mr-1" />
                            查看
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="purchase" className="mt-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
                采购申请列表
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>申请单号</TableHead>
                    <TableHead>物资名称</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead>申请人</TableHead>
                    <TableHead>申请日期</TableHead>
                    <TableHead className="text-center">状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchaseOrders.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-slate-400">
                        <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无采购申请，点击「采购申请」新建
                      </TableCell>
                    </TableRow>
                  )}
                  {purchaseOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{order.id}</TableCell>
                      <TableCell className="font-medium text-slate-800">{order.material}</TableCell>
                      <TableCell className="text-center text-slate-600">{order.quantity}</TableCell>
                      <TableCell className="text-sm text-slate-600">{order.applicant}</TableCell>
                      <TableCell className="text-sm text-slate-500">{order.date}</TableCell>
                      <TableCell className="text-center">
                        {order.status === '待审批' && (
                          <Badge className="text-xs bg-amber-500">{order.status}</Badge>
                        )}
                        {order.status === '已审批' && (
                          <Badge className="text-xs bg-blue-500">{order.status}</Badge>
                        )}
                        {order.status === '已入库' && (
                          <Badge className="text-xs bg-emerald-500">{order.status}</Badge>
                        )}
                        {order.status === '已驳回' && (
                          <Badge className="text-xs bg-red-500">{order.status}</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <button
                          className="text-sm text-blue-600 hover:text-blue-700"
                          onClick={() => setShowOrderDetailDialog(order)}
                        >
                          查看
                        </button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="outbound" className="mt-4">
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <ArrowDownCircle className="w-4 h-4 text-blue-600" />
                出库记录
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>出库单号</TableHead>
                    <TableHead>物资名称</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead>领用人</TableHead>
                    <TableHead>手术间</TableHead>
                    <TableHead>出库时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {outboundRecords.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-slate-400">
                        暂无出库记录
                      </TableCell>
                    </TableRow>
                  )}
                  {outboundRecords.map((r) => (
                    <TableRow key={r.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{r.id}</TableCell>
                      <TableCell className="font-medium text-slate-800">{r.material}</TableCell>
                      <TableCell className="text-center text-blue-600 font-medium">-{r.quantity}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.receiver || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{r.room}</TableCell>
                      <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 入库弹窗 */}
      <Dialog open={showInboundDialog} onOpenChange={setShowInboundDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>耗材入库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialNameOptions}
                value={inboundForm.materialId}
                onChange={(v) => {
                  const item = v as MaterialNameOption;
                  setInboundForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入耗材名称"
                allowCreate
                onCreate={(kw) => {
                  const newItem = { id: `custom-${Date.now()}`, name: kw };
                  setInboundForm((prev) => ({ ...prev, material: kw, materialId: newItem.id }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="如：5ml" value={inboundForm.spec} onChange={(e) => setInboundForm({ ...inboundForm, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={inboundForm.unit} onChange={(e) => setInboundForm({ ...inboundForm, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">入库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" value={inboundForm.qty} onChange={(e) => setInboundForm({ ...inboundForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价(元)</Label>
                <Input className="h-9 text-sm" type="number" placeholder="元" value={inboundForm.price} onChange={(e) => setInboundForm({ ...inboundForm, price: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">批号</Label>
              <Input className="h-9 text-sm" placeholder="请输入批号" value={inboundForm.batchNo} onChange={(e) => setInboundForm({ ...inboundForm, batchNo: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">入库人</Label>
              <DoctorSelect
                value={inboundForm.operator}
                onChange={(doc: Doctor) => setInboundForm((prev) => ({ ...prev, operator: doc.name }))}
                placeholder="选择入库人"
                allowCreate
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInboundDialog(false)}>取消</Button>
            <Button onClick={handleInbound}>确认入库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 出库弹窗 */}
      <Dialog open={showOutboundDialog} onOpenChange={setShowOutboundDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>耗材出库</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">耗材名称</Label>
              <ConsumableSelect
                items={consumables}
                value={outboundForm.materialId}
                onChange={(v) => {
                  const item = v as Consumable;
                  setOutboundForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name', 'code']}
                labelKey="name"
                valueKey="id"
                placeholder="选择耗材"
                allowCreate
                onCreate={(kw) => {
                  const newItem = { id: `custom-${Date.now()}`, name: kw, code: '', spec: '', unit: '个', stock: 0, safety: 0, price: 0 };
                  setOutboundForm((prev) => ({ ...prev, material: kw, materialId: newItem.id }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">出库数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" value={outboundForm.qty} onChange={(e) => setOutboundForm({ ...outboundForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前库存</Label>
                <Input className="h-9 text-sm bg-slate-50" value={currentStockItem?.stock ?? 0} readOnly />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用手术间</Label>
              <Select value={outboundForm.room} onValueChange={(v) => setOutboundForm({ ...outboundForm, room: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['OR-01', 'OR-02', 'OR-03', 'OR-04', 'OR-05', 'OR-06', 'OR-07', 'OR-08'].map((r) => (
                    <SelectItem key={r} value={r}>{r}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">领用人</Label>
              <DoctorSelect
                value={outboundForm.receiver}
                onChange={(doc: Doctor) => setOutboundForm((prev) => ({ ...prev, receiver: doc.name, receiverId: doc.id }))}
                placeholder="选择领用人"
                allowCreate
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOutboundDialog(false)}>取消</Button>
            <Button onClick={handleOutbound}>确认出库</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 采购申请弹窗 */}
      <Dialog open={showPurchaseDialog} onOpenChange={setShowPurchaseDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增采购申请</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialNameOptions}
                value={purchaseForm.materialId}
                onChange={(v) => {
                  const item = v as MaterialNameOption;
                  setPurchaseForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  const newItem = { id: `custom-${Date.now()}`, name: kw };
                  setPurchaseForm((prev) => ({ ...prev, material: kw, materialId: newItem.id }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">申请数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" value={purchaseForm.qty} onChange={(e) => setPurchaseForm({ ...purchaseForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">当前库存</Label>
                <Input className="h-9 text-sm bg-slate-50" readOnly value={consumables.find((c) => c.name === purchaseForm.material)?.stock ?? '-'} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请原因</Label>
              <Textarea
                className="w-full min-h-[60px]"
                placeholder="请输入申请原因..."
                value={purchaseForm.reason}
                onChange={(e) => setPurchaseForm({ ...purchaseForm, reason: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请人</Label>
              <DoctorSelect
                value={purchaseForm.applicant}
                onChange={(doc: Doctor) => setPurchaseForm((prev) => ({ ...prev, applicant: doc.name, applicantId: doc.id }))}
                placeholder="选择申请人"
                allowCreate
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPurchaseDialog(false)}>取消</Button>
            <Button onClick={handlePurchaseSubmit}>提交申请</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 库存详情弹窗 */}
      <Dialog open={!!showDetailDialog} onOpenChange={(o) => !o && setShowDetailDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>耗材详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资编码</div>
                  <div className="text-sm font-mono">{showDetailDialog.code}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资名称</div>
                  <div className="text-sm font-medium text-slate-800">{showDetailDialog.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">规格</div>
                  <div className="text-sm">{showDetailDialog.spec}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单位</div>
                  <div className="text-sm">{showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">库存数量</div>
                  <div className={`text-sm font-bold ${getStatusColor(getStatus(showDetailDialog.stock, showDetailDialog.safety))}`}>
                    {showDetailDialog.stock} {showDetailDialog.unit}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">安全库存</div>
                  <div className="text-sm">{showDetailDialog.safety} {showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单价</div>
                  <div className="text-sm">¥{showDetailDialog.price.toLocaleString()}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">库存状态</div>
                  {getStatusBadge(getStatus(showDetailDialog.stock, showDetailDialog.safety))}
                </div>
              </div>
              {showDetailDialog.batchNo && (
                <div>
                  <div className="text-xs text-slate-400 mb-1">当前批号</div>
                  <div className="text-sm font-mono">{showDetailDialog.batchNo}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 采购单详情弹窗 */}
      <Dialog open={!!showOrderDetailDialog} onOpenChange={(o) => !o && setShowOrderDetailDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>采购申请详情</DialogTitle>
          </DialogHeader>
          {showOrderDetailDialog && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请单号</div>
                  <div className="text-sm font-mono">{showOrderDetailDialog.id}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">状态</div>
                  <Badge className="text-xs bg-blue-500">{showOrderDetailDialog.status}</Badge>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资名称</div>
                  <div className="text-sm font-medium">{showOrderDetailDialog.material}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请数量</div>
                  <div className="text-sm">{showOrderDetailDialog.quantity}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请人</div>
                  <div className="text-sm">{showOrderDetailDialog.applicant}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请日期</div>
                  <div className="text-sm">{showOrderDetailDialog.date}</div>
                </div>
              </div>
              {showOrderDetailDialog.reason && (
                <div>
                  <div className="text-xs text-slate-400 mb-1">申请原因</div>
                  <div className="text-sm text-slate-700">{showOrderDetailDialog.reason}</div>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowOrderDetailDialog(null)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 盘点弹窗 */}
      <Dialog open={showStocktakeDialog} onOpenChange={setShowStocktakeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>库存盘点</DialogTitle>
            <DialogDescription>
              生成当前库存盘点记录，共 {consumables.length} 种耗材
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">耗材种类</span>
              <span className="font-medium">{consumables.length} 种</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">库存总金额</span>
              <span className="font-medium">¥{totalValue.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">库存预警</span>
              <span className="font-medium text-amber-600">{lowStockCount} 种</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">盘点时间</span>
              <span className="font-medium">{new Date().toLocaleString('zh-CN')}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStocktakeDialog(false)}>取消</Button>
            <Button onClick={() => { toast.success('盘点完成，数据已确认'); setShowStocktakeDialog(false); }}>
              确认盘点
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
