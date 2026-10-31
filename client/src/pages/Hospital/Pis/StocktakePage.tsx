import { useState, useMemo } from 'react';
import {
  Plus,
  Printer,
  Search,
  Filter,
  FileText,
  Eye,
  Package,
  CheckCircle2,
  XCircle,
  Edit3,
  Clock,
  AlertTriangle,
  Image as ImageIcon,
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
import { Label } from '@client/src/components/ui/label';
import { useLocalStorage, genId } from './utils/useLocalStorage';
import { getInventory, subscribeInventory, type InventoryItem } from '@client/src/utils/pharmacy-data';

interface StocktakeItem {
  drugId: string;
  drugName: string;
  specLabel: string;
  unit: string;
  systemQty: number;
  actualQty: number;
  diffQty: number;
  batchNo: string;
}

interface StocktakeOrder {
  id: string;
  no: string;
  title: string;
  status: 'draft' | 'processing' | 'completed' | 'cancelled';
  items: StocktakeItem[];
  createdAt: string;
  completedAt?: string;
  operator?: string;
  remark?: string;
  diffSummary: {
    more: number;
    less: number;
    matched: number;
  };
}

const STORAGE_KEY = 'pis_stocktake_orders';

const statusLabels: Record<string, string> = {
  draft: '草稿',
  processing: '盘点中',
  completed: '已完成',
  cancelled: '已取消',
};

const statusColors: Record<string, string> = {
  draft: 'bg-slate-100 text-slate-600',
  processing: 'bg-amber-100 text-amber-600',
  completed: 'bg-emerald-100 text-emerald-600',
  cancelled: 'bg-red-100 text-red-600',
};

export default function StocktakePage() {
  const [orders, setOrders] = useLocalStorage<StocktakeOrder[]>(STORAGE_KEY, []);
  const [statusFilter, setStatusFilter] = useState('all');
  const [keyword, setKeyword] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState<StocktakeOrder | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [operator, setOperator] = useState(() => {
    try {
      const raw = localStorage.getItem('pis_current_staff');
      if (raw) return JSON.parse(raw).name || '';
    } catch { /* ignore */ }
    return '';
  });

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'all' && o.status !== statusFilter) return false;
      if (keyword && !o.no.includes(keyword) && !o.title.includes(keyword)) return false;
      return true;
    });
  }, [orders, statusFilter, keyword]);

  const stats = useMemo(() => {
    return {
      total: orders.length,
      processing: orders.filter((o) => o.status === 'processing').length,
      completed: orders.filter((o) => o.status === 'completed').length,
      diff: orders.reduce((acc, o) => acc + o.diffSummary.more + o.diffSummary.less, 0),
    };
  }, [orders]);

  const handleExportImage = () => {
    // 导出弹窗内的盘点单内容区域
    const dialog = document.querySelector('[role="dialog"]');
    if (!dialog) return;
    const content = dialog.querySelector('.space-y-3');
    if (content instanceof HTMLElement) {
      import('@client/src/utils/export-a4-image').then(({ exportA4PagedImages }) => {
        exportA4PagedImages(content, { fileName: '盘点单' }).catch(() => {});
      }).catch(() => {});
    }
  };

  const handleCreate = () => {
    if (!newTitle.trim()) {
      toast.error('请输入盘点单标题');
      return;
    }
    const no = 'PD' + new Date().toISOString().slice(0, 10).replace(/-/g, '') + String(orders.length + 1).padStart(3, '0');
    const order: StocktakeOrder = {
      id: genId('stocktake'),
      no,
      title: newTitle.trim(),
      status: 'processing',
      items: [],
      createdAt: new Date().toISOString(),
      operator,
      diffSummary: { more: 0, less: 0, matched: 0 },
    };
    setOrders((prev) => [order, ...prev]);
    setShowCreate(false);
    setNewTitle('');
    toast.success('盘点单创建成功');
  };

  const updateItemQty = (orderId: string, drugId: string, actualQty: number) => {
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const items = o.items.map((it) =>
          it.drugId === drugId
            ? { ...it, actualQty, diffQty: actualQty - it.systemQty }
            : it,
        );
        const diffSummary = {
          more: items.filter((i) => i.diffQty > 0).length,
          less: items.filter((i) => i.diffQty < 0).length,
          matched: items.filter((i) => i.diffQty === 0).length,
        };
        return { ...o, items, diffSummary };
      }),
    );
  };

  // 从当前库存导入所有药品到盘点单
  const importFromInventory = (orderId: string) => {
    const inventory: InventoryItem[] = getInventory();
    if (inventory.length === 0) {
      toast.error('当前库存数据为空');
      return;
    }
    const newItems: StocktakeItem[] = inventory.map((inv) => ({
      drugId: inv.id,
      drugName: inv.drugName,
      specLabel: inv.specLabel,
      unit: inv.unit,
      systemQty: inv.quantity,
      actualQty: inv.quantity,
      diffQty: 0,
      batchNo: inv.batchNo || '',
    }));
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        // 合并：已有的保留，没有的新增
        const existingMap = new Map(o.items.map((it) => [it.drugId, it]));
        for (const item of newItems) {
          if (!existingMap.has(item.drugId)) {
            existingMap.set(item.drugId, item);
          }
        }
        const items = Array.from(existingMap.values());
        const diffSummary = {
          more: items.filter((i) => i.diffQty > 0).length,
          less: items.filter((i) => i.diffQty < 0).length,
          matched: items.filter((i) => i.diffQty === 0).length,
        };
        return { ...o, items, diffSummary };
      }),
    );
    toast.success(`已从库存导入 ${newItems.length} 种药品`);
  };

  const addItemToOrder = (orderId: string) => {
    const drugName = prompt('请输入药品名称');
    if (!drugName) return;
    const sysQty = Number(prompt('请输入系统库存数量') || '0');
    const newItem: StocktakeItem = {
      drugId: genId('drug'),
      drugName,
      specLabel: '',
      unit: '盒',
      systemQty: sysQty,
      actualQty: 0,
      diffQty: -sysQty,
      batchNo: '',
    };
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const items = [...o.items, newItem];
        const diffSummary = {
          more: items.filter((i) => i.diffQty > 0).length,
          less: items.filter((i) => i.diffQty < 0).length,
          matched: items.filter((i) => i.diffQty === 0).length,
        };
        return { ...o, items, diffSummary };
      }),
    );
  };

  const completeOrder = (order: StocktakeOrder) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === order.id
          ? { ...o, status: 'completed', completedAt: new Date().toISOString() }
          : o,
      ),
    );
    toast.success('盘点单已完成');
    setViewOrder(null);
  };

  const cancelOrder = (order: StocktakeOrder) => {
    setOrders((prev) => prev.map((o) => (o.id === order.id ? { ...o, status: 'cancelled' } : o)));
    toast.success('盘点单已取消');
    setViewOrder(null);
  };

  const handlePrint = (order: StocktakeOrder) => {
    // 打开新窗口打印
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      toast.error('无法打开打印窗口');
      return;
    }
    const html = `
      <html>
      <head>
        <title>盘点单 ${order.no}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, sans-serif; padding: 30px; }
          h1 { text-align: center; font-size: 20px; margin-bottom: 5px; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 13px; color: #666; }
          table { width: 100%; border-collapse: collapse; font-size: 13px; }
          th, td { border: 1px solid #ddd; padding: 6px 8px; text-align: left; }
          th { background: #f5f5f5; }
          .right { text-align: right; }
          .center { text-align: center; }
          .more { color: #059669; }
          .less { color: #dc2626; }
          .footer { margin-top: 30px; display: flex; justify-content: space-between; font-size: 13px; }
          @media print { .no-print { display: none; } }
        </style>
      </head>
      <body>
        <h1>药品盘点单</h1>
        <div class="meta">
          <span>单据号：${order.no}</span>
          <span>标题：${order.title}</span>
          <span>创建时间：${new Date(order.createdAt).toLocaleString()}</span>
        </div>
        <table>
          <thead>
            <tr>
              <th class="center" style="width:40px">序号</th>
              <th>药品名称</th>
              <th>规格</th>
              <th class="right" style="width:100px">系统库存</th>
              <th class="right" style="width:100px">实盘数量</th>
              <th class="right" style="width:100px">差异</th>
              <th style="width:100px">批号</th>
            </tr>
          </thead>
          <tbody>
            ${order.items.map((item, i) => `
              <tr>
                <td class="center">${i + 1}</td>
                <td>${item.drugName}</td>
                <td>${item.specLabel || '—'}</td>
                <td class="right">${item.systemQty}</td>
                <td class="right">${item.actualQty}</td>
                <td class="right ${item.diffQty > 0 ? 'more' : item.diffQty < 0 ? 'less' : ''}">
                  ${item.diffQty > 0 ? '+' : ''}${item.diffQty}
                </td>
                <td>${item.batchNo || '—'}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div class="footer">
          <div>盘盈：${order.diffSummary.more} 种</div>
          <div>盘亏：${order.diffSummary.less} 种</div>
          <div>相符：${order.diffSummary.matched} 种</div>
          <div>经办人：${order.operator || '—'}</div>
        </div>
        <div class="no-print" style="text-align:center;margin-top:20px">
          <button onclick="window.print()" style="padding:8px 24px;background:#2563eb;color:#fff;border:none;border-radius:6px;cursor:pointer;">打印</button>
        </div>
      </body>
      </html>
    `;
    printWindow.document.write(html);
    printWindow.document.close();
  };

  return (
    <div className="space-y-3">
      {/* 筛选栏 */}
      <div className="bg-white rounded-lg p-3 shadow-sm border border-slate-100 flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={16} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            placeholder="搜索盘点单号/标题..."
            className="pl-8 h-8 text-sm"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        <Filter size={16} className="text-slate-400" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-32 h-8 text-sm">
            <SelectValue placeholder="盘点状态" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">全部状态</SelectItem>
            <SelectItem value="draft">草稿</SelectItem>
            <SelectItem value="processing">盘点中</SelectItem>
            <SelectItem value="completed">已完成</SelectItem>
            <SelectItem value="cancelled">已取消</SelectItem>
          </SelectContent>
        </Select>
        <Button size="sm" variant="default" onClick={() => setShowCreate(true)}>
          <Plus size={14} className="mr-1" /> 新建盘点
        </Button>
      </div>

      {/* 统计 */}
      <div className="flex items-center gap-3 flex-wrap">
        <Badge className="bg-blue-100 text-blue-700 border-0">
          <FileText size={12} className="mr-1" /> 盘点单总数：{stats.total}
        </Badge>
        <Badge className="bg-amber-100 text-amber-700 border-0">进行中：{stats.processing}</Badge>
        <Badge className="bg-emerald-100 text-emerald-700 border-0">已完成：{stats.completed}</Badge>
        <Badge className="bg-red-100 text-red-700 border-0">差异品种：{stats.diff}</Badge>
      </div>

      {/* 列表 */}
      <div className="bg-white rounded-lg shadow-sm border border-slate-100 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 border-b border-slate-100">
            <tr className="text-xs text-slate-500">
              <th className="text-left py-2.5 px-3 font-medium">盘点单号</th>
              <th className="text-left py-2.5 px-3 font-medium">标题</th>
              <th className="text-center py-2.5 px-3 font-medium">品种数</th>
              <th className="text-center py-2.5 px-3 font-medium">盘盈</th>
              <th className="text-center py-2.5 px-3 font-medium">盘亏</th>
              <th className="text-center py-2.5 px-3 font-medium">相符</th>
              <th className="text-left py-2.5 px-3 font-medium">创建时间</th>
              <th className="text-left py-2.5 px-3 font-medium">经办人</th>
              <th className="text-center py-2.5 px-3 font-medium">状态</th>
              <th className="text-center py-2.5 px-3 font-medium">操作</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={10} className="py-16 text-center text-slate-400 text-sm">
                  暂无盘点单
                </td>
              </tr>
            ) : (
              filtered.map((order) => (
                <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="py-2.5 px-3 font-mono text-xs text-blue-600">{order.no}</td>
                  <td className="py-2.5 px-3 text-slate-700 font-medium">{order.title}</td>
                  <td className="py-2.5 px-3 text-center text-slate-700">{order.items.length}</td>
                  <td className="py-2.5 px-3 text-center text-emerald-600">{order.diffSummary.more}</td>
                  <td className="py-2.5 px-3 text-center text-red-600">{order.diffSummary.less}</td>
                  <td className="py-2.5 px-3 text-center text-slate-500">{order.diffSummary.matched}</td>
                  <td className="py-2.5 px-3 text-slate-500 text-xs">
                    {new Date(order.createdAt).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 text-slate-600">{order.operator || '—'}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className={`text-xs px-2 py-0.5 rounded-full ${statusColors[order.status]}`}>
                      {statusLabels[order.status]}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => setViewOrder(order)}
                        className="text-blue-600 text-xs hover:underline flex items-center gap-1"
                      >
                        <Eye size={12} /> 查看
                      </button>
                      <span className="text-slate-200">|</span>
                      <button
                        onClick={() => handlePrint(order)}
                        className="text-emerald-600 text-xs hover:underline flex items-center gap-1"
                      >
                        <Printer size={12} /> 打印
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 新建弹窗 */}
      <Dialog open={showCreate} onOpenChange={setShowCreate}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新建盘点单</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div>
              <Label>盘点标题 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 mt-1"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="如：2024年第一季度药品盘点"
              />
            </div>
            <div>
              <Label>经办人</Label>
              <Input
                className="h-9 mt-1"
                value={operator}
                onChange={(e) => setOperator(e.target.value)}
              />
            </div>
            <div className="bg-blue-50 rounded-lg p-3 text-xs text-blue-700">
              <AlertTriangle size={14} className="inline mr-1 -mt-0.5" />
              创建后可在详情中录入实盘数量。
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowCreate(false)}>取消</Button>
            <Button variant="default" onClick={handleCreate}>创建</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看详情弹窗 */}
      <Dialog open={!!viewOrder} onOpenChange={(o) => !o && setViewOrder(null)}>
        <DialogContent className="max-w-4xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>盘点单详情 - {viewOrder?.no}</span>
              <Badge className={statusColors[viewOrder?.status || '']}>
                {viewOrder ? statusLabels[viewOrder.status] : ''}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          {viewOrder && (
            <div className="space-y-3 text-sm">
              <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-4 gap-3">
                <div>
                  <span className="text-slate-500 text-xs">标题：</span>
                  <span className="text-slate-700">{viewOrder.title}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">品种数：</span>
                  <span className="text-slate-700">{viewOrder.items.length} 种</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">创建时间：</span>
                  <span className="text-slate-700">
                    {new Date(viewOrder.createdAt).toLocaleString()}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs">经办人：</span>
                  <span className="text-slate-700">{viewOrder.operator || '—'}</span>
                </div>
              </div>

              {/* 盘点明细 */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-slate-700">盘点明细</h4>
                  {viewOrder.status === 'processing' && (
                    <div className="flex items-center gap-2">
                      <Button size="sm" variant="outline" onClick={() => importFromInventory(viewOrder.id)}>
                        <Package size={14} className="mr-1" /> 从库存导入
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => addItemToOrder(viewOrder.id)}>
                        <Plus size={14} className="mr-1" /> 添加药品
                      </Button>
                    </div>
                  )}
                </div>
                {viewOrder.items.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 text-sm bg-slate-50 rounded-lg">
                    暂无盘点药品，点击上方按钮添加
                  </div>
                ) : (
                  <table className="w-full text-sm border border-slate-200 rounded-lg overflow-hidden">
                    <thead className="bg-slate-50 text-xs text-slate-500">
                      <tr>
                        <th className="text-left py-2 px-2 font-medium">药品名称</th>
                        <th className="text-center py-2 px-2 font-medium">规格</th>
                        <th className="text-right py-2 px-2 font-medium">系统库存</th>
                        <th className="text-right py-2 px-2 font-medium">实盘数量</th>
                        <th className="text-right py-2 px-2 font-medium">差异</th>
                      </tr>
                    </thead>
                    <tbody>
                      {viewOrder.items.map((item) => (
                        <tr key={item.drugId} className="border-t border-slate-100">
                          <td className="py-2 px-2 text-slate-700">{item.drugName}</td>
                          <td className="py-2 px-2 text-center text-xs text-slate-500">{item.specLabel || '—'}</td>
                          <td className="py-2 px-2 text-right text-slate-600">{item.systemQty}</td>
                          <td className="py-2 px-2 text-right">
                            {viewOrder.status === 'processing' ? (
                              <Input
                                type="number"
                                className="h-7 w-20 ml-auto text-right text-sm"
                                value={item.actualQty}
                                onChange={(e) =>
                                  updateItemQty(viewOrder.id, item.drugId, Number(e.target.value) || 0)
                                }
                              />
                            ) : (
                              <span className="text-slate-700">{item.actualQty}</span>
                            )}
                          </td>
                          <td className={`py-2 px-2 text-right font-medium ${
                            item.diffQty > 0 ? 'text-emerald-600' :
                            item.diffQty < 0 ? 'text-red-600' : 'text-slate-500'
                          }`}>
                            {item.diffQty > 0 ? '+' : ''}{item.diffQty}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>

              {/* 差异汇总 */}
              {viewOrder.items.length > 0 && (
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-xs space-y-1">
                  <p className="text-amber-700 font-medium">差异汇总</p>
                  <p className="text-emerald-600">盘盈：{viewOrder.diffSummary.more} 种</p>
                  <p className="text-red-600">盘亏：{viewOrder.diffSummary.less} 种</p>
                  <p className="text-slate-600">账实相符：{viewOrder.diffSummary.matched} 种</p>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOrder(null)}>关闭</Button>
            <Button variant="outline" onClick={() => viewOrder && handlePrint(viewOrder)}>
              <Printer size={14} className="mr-1" /> 打印盘点单
            </Button>
            <Button variant="outline" onClick={handleExportImage}>
              <ImageIcon size={14} className="mr-1" /> 导出图片
            </Button>
            {viewOrder?.status === 'processing' && (
              <>
                <Button variant="default" className="bg-red-600 hover:bg-red-700" onClick={() => viewOrder && cancelOrder(viewOrder)}>
                  <XCircle size={14} className="mr-1" /> 取消盘点
                </Button>
                <Button variant="default" className="bg-emerald-600 hover:bg-emerald-700" onClick={() => viewOrder && completeOrder(viewOrder)}>
                  <CheckCircle2 size={14} className="mr-1" /> 完成盘点
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
