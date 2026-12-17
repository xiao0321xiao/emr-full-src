import { useState, useEffect } from 'react';
import { Package, Plus, Search, ArrowDownToLine, ArrowUpFromLine, FileSpreadsheet, X, Trash2, Edit, Eye, Check } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import { Textarea } from '@client/src/components/ui/textarea';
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
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { toast } from 'sonner';
import { showConfirm } from '@lark-apaas/client-toolkit';
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import * as hisApi from '@client/src/api/his';
import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';
import type { HisDrugInventory } from '@shared/api.interface';

const STORAGE_KEY = 'his_inventory_orders';

type OrderType = 'stock-in' | 'stock-out' | 'stocktake';
type OrderStatus = 'draft' | 'submitted' | 'cancelled';

interface OrderItem {
  drugId: string;
  drugName: string;
  spec: string;
  manufacturer: string;
  unit: string;
  quantity: number;
  unitPrice: number;
  amount: number;
  systemQty?: number; // 账面数量（盘点用）
  diffQty?: number;   // 盈亏数量（盘点用）
}

interface InventoryOrder {
  id: string;
  orderNo: string;
  type: OrderType;
  supplier?: string;     // 入库：供应商
  pharmacy?: string;     // 出库：请领药房
  operator: string;      // 操作人
  remark: string;
  totalAmount: number;
  status: OrderStatus;
  items: OrderItem[];
  createdAt: string;
  submittedAt?: string;
}

function loadOrders(): InventoryOrder[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [];
}

function saveOrders(orders: InventoryOrder[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
}

function genOrderNo(type: OrderType): string {
  const d = new Date();
  const pad = (n: number) => n.toString().padStart(2, '0');
  const dateStr = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`;
  const rand = Math.random().toString(36).slice(2, 6).toUpperCase();
  const prefix = type === 'stock-in' ? 'RK' : type === 'stock-out' ? 'CK' : 'PD';
  return `${prefix}${dateStr}${rand}`;
}

function genId(): string {
  return `ord_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

const statusMap: Record<OrderStatus, { label: string; className: string }> = {
  draft: { label: '草稿', className: 'bg-slate-100 text-slate-600' },
  submitted: { label: '已生效', className: 'bg-green-100 text-green-700' },
  cancelled: { label: '已取消', className: 'bg-red-100 text-red-700' },
};

const typeLabel: Record<OrderType, string> = {
  'stock-in': '入库单',
  'stock-out': '出库单',
  'stocktake': '盘点单',
};

export default function PharmacyWarehousePage() {
  const [tab, setTab] = useState('stock-in');
  const [orders, setOrders] = useState<InventoryOrder[]>([]);
  const [drugInventory, setDrugInventory] = useState<HisDrugInventory[]>([]);
  const [loading, setLoading] = useState(true);

  // 表单弹窗
  const [formDialogOpen, setFormDialogOpen] = useState(false);
  const [formMode, setFormMode] = useState<'create' | 'edit' | 'view'>('create');
  const [currentOrder, setCurrentOrder] = useState<InventoryOrder | null>(null);
  const [formType, setFormType] = useState<OrderType>('stock-in');
  const [formData, setFormData] = useState({
    supplier: '',
    pharmacy: '',
    operator: '仓库管理员',
    remark: '',
    items: [] as OrderItem[],
  });

  // 药品选择弹窗
  const [drugDialogOpen, setDrugDialogOpen] = useState(false);
  const [drugSearch, setDrugSearch] = useState('');
  const { results: mixedDrugResults, nhsaLoading, search: doMixedDrugSearch } = useMixedDrugSearch({
    commonLimit: 30,
    nhsaLimit: 50,
  });

  useEffect(() => {
    setOrders(loadOrders());
    loadDrugInventory();
  }, []);

  const loadDrugInventory = async () => {
    setLoading(true);
    try {
      const data = await hisApi.listDrugInventory();
      setDrugInventory(data);
    } catch {
      setDrugInventory([]);
    } finally {
      setLoading(false);
    }
  };

  const filteredOrders = orders.filter((o) => {
    if (tab === 'stock-in') return o.type === 'stock-in';
    if (tab === 'stock-out') return o.type === 'stock-out';
    if (tab === 'stocktake') return o.type === 'stocktake';
    return false;
  });

  const totalAmount = useMemoSum(
    filteredOrders.filter((o) => o.status === 'submitted')
  );

  const openCreate = (type: OrderType) => {
    setFormType(type);
    setFormMode('create');
    setFormData({
      supplier: type === 'stock-in' ? '' : '',
      pharmacy: type === 'stock-out' ? '门诊药房' : '',
      operator: '仓库管理员',
      remark: '',
      items: [],
    });
    setFormDialogOpen(true);
  };

  const openView = (order: InventoryOrder) => {
    setCurrentOrder(order);
    setFormType(order.type);
    setFormMode('view');
    setFormData({
      supplier: order.supplier || '',
      pharmacy: order.pharmacy || '',
      operator: order.operator,
      remark: order.remark,
      items: [...order.items],
    });
    setFormDialogOpen(true);
  };

  const openEdit = (order: InventoryOrder) => {
    if (order.status !== 'draft') {
      toast('已生效的单据不可编辑');
      return;
    }
    setCurrentOrder(order);
    setFormType(order.type);
    setFormMode('edit');
    setFormData({
      supplier: order.supplier || '',
      pharmacy: order.pharmacy || '',
      operator: order.operator,
      remark: order.remark,
      items: [...order.items],
    });
    setFormDialogOpen(true);
  };

  const handleAddDrug = (drug: DrugSpecItem) => {
    const exists = formData.items.find((i) => i.drugId === drug.id);
    if (exists) {
      toast('该药品已在明细中');
      return;
    }
    const newItem: OrderItem = {
      drugId: drug.id,
      drugName: drug.genericName,
      spec: drug.spec,
      manufacturer: drug.manufacturer,
      unit: drug.unit,
      quantity: 1,
      unitPrice: drug.price,
      amount: drug.price,
    };
    setFormData({ ...formData, items: [...formData.items, newItem] });
    setDrugDialogOpen(false);
  };

  const handleAddAllForStocktake = () => {
    const allItems: OrderItem[] = drugInventory.map((inv) => ({
      drugId: inv.id,
      drugName: inv.drugName,
      spec: inv.specLabel || '',
      manufacturer: inv.manufacturer || '',
      unit: inv.unit,
      quantity: inv.quantity,
      unitPrice: inv.unitPrice,
      amount: inv.quantity * inv.unitPrice,
      systemQty: inv.quantity,
      diffQty: 0,
    }));
    setFormData({ ...formData, items: allItems });
    setDrugDialogOpen(false);
    toast(`已加载 ${allItems.length} 个药品`);
  };

  const handleQtyChange = (drugId: string, qty: number) => {
    const items = formData.items.map((i) => {
      if (i.drugId === drugId) {
        const newQty = Math.max(0, qty);
        return {
          ...i,
          quantity: newQty,
          amount: Number((newQty * i.unitPrice).toFixed(2)),
          diffQty: i.systemQty !== undefined ? newQty - i.systemQty : undefined,
        };
      }
      return i;
    });
    setFormData({ ...formData, items });
  };

  const handleRemoveItem = (drugId: string) => {
    setFormData({ ...formData, items: formData.items.filter((i) => i.drugId !== drugId) });
  };

  const handleSave = (submit: boolean) => {
    if (formData.items.length === 0) {
      toast('请添加至少一条明细');
      return;
    }

    const now = new Date().toISOString();
    const totalAmount = formData.items.reduce((sum, i) => sum + i.amount, 0);

    if (formMode === 'create') {
      const newStatus: OrderStatus = submit ? 'submitted' : 'draft';
      const newOrder: InventoryOrder = {
        id: genId(),
        orderNo: genOrderNo(formType),
        type: formType,
        supplier: formType === 'stock-in' ? formData.supplier : undefined,
        pharmacy: formType === 'stock-out' ? formData.pharmacy : undefined,
        operator: formData.operator,
        remark: formData.remark,
        totalAmount: Number(totalAmount.toFixed(2)),
        status: newStatus,
        items: formData.items,
        createdAt: now,
        submittedAt: submit ? now : undefined,
      };
      const updated = [newOrder, ...orders];
      setOrders(updated);
      saveOrders(updated);
      toast(submit ? `${typeLabel[formType]}已提交` : '草稿已保存');
    } else if (formMode === 'edit' && currentOrder) {
      const newStatus: OrderStatus = submit ? 'submitted' : 'draft';
      const updated: InventoryOrder[] = orders.map((o) =>
        o.id === currentOrder.id
          ? {
              ...o,
              supplier: formType === 'stock-in' ? formData.supplier : undefined,
              pharmacy: formType === 'stock-out' ? formData.pharmacy : undefined,
              operator: formData.operator,
              remark: formData.remark,
              totalAmount: Number(totalAmount.toFixed(2)),
              status: newStatus,
              items: formData.items,
              submittedAt: submit ? now : undefined,
            }
          : o
      );
      setOrders(updated);
      saveOrders(updated);
      toast(submit ? `${typeLabel[formType]}已提交` : '已保存');
    }

    setFormDialogOpen(false);
  };

  const handleDelete = async (order: InventoryOrder) => {
    if (order.status !== 'draft') {
      toast('已生效的单据不可删除');
      return;
    }
    if (!(await showConfirm(`确定要删除${typeLabel[order.type]}「${order.orderNo}」吗？`))) return;
    const updated = orders.filter((o) => o.id !== order.id);
    setOrders(updated);
    saveOrders(updated);
    toast('已删除');
  };

  // 药品选择弹窗搜索：混合搜索（常用药 + 医保全量）
  const handleDrugDialogSearch = (value: string) => {
    setDrugSearch(value);
    doMixedDrugSearch(value);
  };

  // 无关键词时显示常用药前 50 条，有关键词时用混合搜索结果
  const displayDrugs = drugSearch.trim()
    ? mixedDrugResults.map((r) => r.drug)
    : DRUG_SPEC_LIST.slice(0, 50);

  const formTotal = formData.items.reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药库管理</h1>
          <p className="text-sm text-slate-500 mt-1">药品采购入库、出库请领、库存盘点</p>
        </div>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="stock-in" className="flex items-center gap-2">
                <ArrowDownToLine className="w-4 h-4" />
                入库单
              </TabsTrigger>
              <TabsTrigger value="stock-out" className="flex items-center gap-2">
                <ArrowUpFromLine className="w-4 h-4" />
                出库单
              </TabsTrigger>
              <TabsTrigger value="stocktake" className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4" />
                盘点单
              </TabsTrigger>
            </TabsList>

            <TabsContent value="stock-in">
              <OrderListContent
                orders={filteredOrders}
                type="stock-in"
                onCreate={() => openCreate('stock-in')}
                onView={openView}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            </TabsContent>

            <TabsContent value="stock-out">
              <OrderListContent
                orders={filteredOrders}
                type="stock-out"
                onCreate={() => openCreate('stock-out')}
                onView={openView}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            </TabsContent>

            <TabsContent value="stocktake">
              <OrderListContent
                orders={filteredOrders}
                type="stocktake"
                onCreate={() => openCreate('stocktake')}
                onView={openView}
                onEdit={openEdit}
                onDelete={handleDelete}
              />
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* 表单弹窗 */}
      <Dialog open={formDialogOpen} onOpenChange={setFormDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {formMode === 'view' ? `查看${typeLabel[formType]}` :
                formMode === 'edit' ? `编辑${typeLabel[formType]}` :
                `新建${typeLabel[formType]}`}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* 基本信息 */}
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {formType === 'stock-in' && (
                <div className="space-y-1">
                  <Label>供应商</Label>
                  <Input
                    value={formData.supplier}
                    onChange={(e) => setFormData({ ...formData, supplier: e.target.value })}
                    disabled={formMode === 'view'}
                    placeholder="请输入供应商名称"
                  />
                </div>
              )}
              {formType === 'stock-out' && (
                <div className="space-y-1">
                  <Label>请领药房</Label>
                  <Input
                    value={formData.pharmacy}
                    onChange={(e) => setFormData({ ...formData, pharmacy: e.target.value })}
                    disabled={formMode === 'view'}
                    placeholder="请输入药房名称"
                  />
                </div>
              )}
              <div className="space-y-1">
                <Label>操作人</Label>
                <Input
                  value={formData.operator}
                  onChange={(e) => setFormData({ ...formData, operator: e.target.value })}
                  disabled={formMode === 'view'}
                />
              </div>
              <div className="space-y-1 md:col-span-1 col-span-2">
                <Label>备注</Label>
                <Input
                  value={formData.remark}
                  onChange={(e) => setFormData({ ...formData, remark: e.target.value })}
                  disabled={formMode === 'view'}
                  placeholder="可选"
                />
              </div>
            </div>

            {/* 明细列表 */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-sm font-medium text-slate-700">
                  药品明细（{formData.items.length}项）
                </span>
                {formMode !== 'view' && (
                  <div className="flex gap-2">
                    {formType === 'stocktake' && (
                      <Button size="sm" variant="outline" onClick={handleAddAllForStocktake}>
                        加载全部库存
                      </Button>
                    )}
                    <Button size="sm" onClick={() => setDrugDialogOpen(true)}>
                      <Plus className="w-4 h-4 mr-1" />
                      添加药品
                    </Button>
                  </div>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50">
                      <TableHead className="font-medium text-xs text-slate-600">药品名称</TableHead>
                      <TableHead className="font-medium text-xs text-slate-600">规格</TableHead>
                      <TableHead className="font-medium text-xs text-slate-600">厂家</TableHead>
                      {formType === 'stocktake' && (
                        <TableHead className="font-medium text-xs text-slate-600 text-center">账面</TableHead>
                      )}
                      <TableHead className="font-medium text-xs text-slate-600 text-center w-24">
                        {formType === 'stocktake' ? '实盘' : '数量'}
                      </TableHead>
                      {formType === 'stocktake' && (
                        <TableHead className="font-medium text-xs text-slate-600 text-center">盈亏</TableHead>
                      )}
                      {formType !== 'stocktake' && (
                        <TableHead className="font-medium text-xs text-slate-600 text-right">单价</TableHead>
                      )}
                      <TableHead className="font-medium text-xs text-slate-600 text-right">金额</TableHead>
                      {formMode !== 'view' && (
                        <TableHead className="font-medium text-xs text-slate-600 text-center w-12">操作</TableHead>
                      )}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {formData.items.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={formType === 'stocktake' ? 8 : 7} className="text-center py-8 text-slate-400 text-sm">
                          暂无明细，点击「添加药品」添加
                        </TableCell>
                      </TableRow>
                    ) : (
                      formData.items.map((item) => (
                        <TableRow key={item.drugId}>
                          <TableCell className="text-sm font-medium text-slate-800">{item.drugName}</TableCell>
                          <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>
                          <TableCell className="text-sm text-slate-600">{item.manufacturer}</TableCell>
                          {formType === 'stocktake' && (
                            <TableCell className="text-sm text-center text-slate-600">{item.systemQty}</TableCell>
                          )}
                          <TableCell className="text-center">
                            {formMode === 'view' ? (
                              <span className="text-sm">{item.quantity}</span>
                            ) : (
                              <Input
                                type="number"
                                min={0}
                                value={item.quantity}
                                onChange={(e) => handleQtyChange(item.drugId, Number(e.target.value) || 0)}
                                className="w-20 mx-auto text-center"
                              />
                            )}
                          </TableCell>
                          {formType === 'stocktake' && (
                            <TableCell className="text-sm text-center">
                              <span className={
                                (item.diffQty ?? 0) > 0 ? 'text-green-600 font-medium' :
                                (item.diffQty ?? 0) < 0 ? 'text-red-600 font-medium' :
                                'text-slate-500'
                              }>
                                {(item.diffQty ?? 0) > 0 ? '+' : ''}{item.diffQty ?? 0}
                              </span>
                            </TableCell>
                          )}
                          {formType !== 'stocktake' && (
                            <TableCell className="text-sm text-right text-slate-600">
                              ¥{item.unitPrice.toFixed(2)}
                            </TableCell>
                          )}
                          <TableCell className="text-sm text-right font-medium text-slate-800">
                            ¥{item.amount.toFixed(2)}
                          </TableCell>
                          {formMode !== 'view' && (
                            <TableCell className="text-center">
                              <button
                                type="button"
                                onClick={() => handleRemoveItem(item.drugId)}
                                className="text-slate-400 hover:text-red-500 transition-colors"
                                aria-label="删除"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </TableCell>
                          )}
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
              <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
                <span className="text-sm text-slate-600">合计金额：</span>
                <span className="text-xl font-bold text-red-500 ml-2">¥{formTotal.toFixed(2)}</span>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setFormDialogOpen(false)}>
              {formMode === 'view' ? '关闭' : '取消'}
            </Button>
            {formMode !== 'view' && (
              <>
                <Button variant="outline" onClick={() => handleSave(false)}>
                  保存草稿
                </Button>
                <Button onClick={() => handleSave(true)} className="bg-blue-600 hover:bg-blue-700">
                  <Check className="w-4 h-4 mr-1" />
                  提交{typeLabel[formType]}
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 药品选择弹窗 */}
      <Dialog open={drugDialogOpen} onOpenChange={setDrugDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>选择药品</DialogTitle>
          </DialogHeader>
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              className="pl-9"
              placeholder="搜索药品名称、商品名、规格、厂家、医保编码..."
              value={drugSearch}
              onChange={(e) => handleDrugDialogSearch(e.target.value)}
              autoFocus
            />
          </div>
          <div className="flex-1 overflow-y-auto -mx-6 px-6">
            <div className="space-y-1">
              {!drugSearch.trim() && (
                <div className="text-center py-2 text-xs text-slate-400">
                  显示常用药品 50 种，输入关键词可搜索医保全量 26 万+ 药品
                </div>
              )}
              {displayDrugs.length === 0 && !nhsaLoading && (
                <div className="text-center py-8 text-slate-400 text-sm">无匹配药品</div>
              )}
              {nhsaLoading && displayDrugs.length === 0 && (
                <div className="text-center py-8 text-slate-400 text-sm">正在加载医保目录...</div>
              )}
              {displayDrugs.map((drug, idx) => {
                const isNhsa = drug.id.startsWith('nhsa-');
                return (
                  <div
                    key={drug.id + idx}
                    className="flex items-center justify-between p-2 hover:bg-blue-50 rounded-md cursor-pointer transition-colors"
                    onClick={() => handleAddDrug(drug)}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-medium text-slate-800 truncate">{drug.genericName}</span>
                        {isNhsa && (
                          <Badge className="text-[10px] h-4 px-1 bg-emerald-100 text-emerald-700 border-0 flex-shrink-0">医保</Badge>
                        )}
                        <span className="text-xs text-slate-400 truncate">{drug.brandName}</span>
                      </div>
                      <div className="text-xs text-slate-500 truncate">
                        {drug.dosageForm} · {drug.spec} · {drug.manufacturer}
                        {drug.category && drug.category !== '医保目录' ? (
                          <span className="text-slate-400 ml-1">[{drug.category}]</span>
                        ) : null}
                      </div>
                    </div>
                    <div className="text-sm font-medium text-amber-600 flex-shrink-0">
                      {drug.price > 0 ? `¥${drug.price.toFixed(2)}/${drug.unit}` : `—/${drug.unit}`}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function useMemoSum(orders: InventoryOrder[]): number {
  return orders.reduce((sum, o) => sum + o.totalAmount, 0);
}

interface OrderListProps {
  orders: InventoryOrder[];
  type: OrderType;
  onCreate: () => void;
  onView: (o: InventoryOrder) => void;
  onEdit: (o: InventoryOrder) => void;
  onDelete: (o: InventoryOrder) => void;
}

function OrderListContent({ orders, type, onCreate, onView, onEdit, onDelete }: OrderListProps) {
  const actionLabel = type === 'stock-in' ? '新建入库单' : type === 'stock-out' ? '新建请领单' : '开始盘点';

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <div className="text-sm text-slate-500">
          共 <span className="font-medium text-slate-700">{orders.length}</span> 条单据
        </div>
        <Button size="sm" onClick={onCreate} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-1.5" />
          {actionLabel}
        </Button>
      </div>
      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>单据号</TableHead>
              {type === 'stock-in' && <TableHead>供应商</TableHead>}
              {type === 'stock-out' && <TableHead>请领药房</TableHead>}
              {type === 'stocktake' && <TableHead>操作人</TableHead>}
              <TableHead className="text-right">品种数</TableHead>
              <TableHead className="text-right">总金额</TableHead>
              <TableHead>状态</TableHead>
              <TableHead>创建时间</TableHead>
              <TableHead className="text-right">操作</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {orders.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-12 text-slate-400 text-sm">
                  <Package className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>暂无{typeLabel[type]}</p>
                </TableCell>
              </TableRow>
            ) : (
              orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium text-blue-600 font-mono text-sm">{order.orderNo}</TableCell>
                  {type === 'stock-in' && <TableCell className="text-slate-700">{order.supplier || '-'}</TableCell>}
                  {type === 'stock-out' && <TableCell className="text-slate-700">{order.pharmacy || '-'}</TableCell>}
                  {type === 'stocktake' && <TableCell className="text-slate-600">{order.operator}</TableCell>}
                  <TableCell className="text-right text-slate-600">{order.items.length}种</TableCell>
                  <TableCell className="text-right font-medium text-slate-800">¥{order.totalAmount.toLocaleString()}</TableCell>
                  <TableCell>
                    <Badge className={statusMap[order.status].className}>
                      {statusMap[order.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-slate-500 text-xs">
                    {order.createdAt.slice(0, 16).replace('T', ' ')}
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => onView(order)} aria-label="查看">
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      {order.status === 'draft' && (
                        <>
                          <Button size="sm" variant="ghost" onClick={() => onEdit(order)} aria-label="编辑">
                            <Edit className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDelete(order)}
                            aria-label="删除"
                            className="text-red-500 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
