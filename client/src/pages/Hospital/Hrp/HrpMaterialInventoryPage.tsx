import { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  ClipboardCheck,
  Filter,
  Download,
  Eye,
  Edit2,
  AlertTriangle,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { SearchableSelect } from '@client/src/components/SearchableSelect';

interface InventoryItem {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  warehouse: string;
  stock: number;
  safety: number;
  price: number;
  supplier: string;
}

const INITIAL_ITEMS: InventoryItem[] = [];

const CATEGORIES = ['医用耗材', '医疗器械', '消毒用品', '办公用品', '后勤物资', '其他'];
const WAREHOUSES = ['中心库', '一号库', '二号库', '耗材库', '器械库'];

const SEED_MATERIALS = [
  { id: 's1', name: '一次性注射器' },
  { id: 's2', name: '无菌手套' },
  { id: 's3', name: '医用纱布' },
  { id: 's4', name: '留置针' },
  { id: 's5', name: '医用口罩' },
  { id: 's6', name: '引流袋' },
  { id: 's7', name: '医用棉签' },
  { id: 's8', name: '碘伏消毒液' },
  { id: 's9', name: '医用酒精' },
  { id: 's10', name: '一次性手术衣' },
];

function getStatus(stock: number, safety: number): string {
  if (stock === 0) return '紧缺';
  if (stock < safety * 0.3) return '紧缺';
  if (stock < safety) return '不足';
  if (stock > safety * 5) return '超储';
  return '正常';
}

function getStatusBadge(status: string) {
  switch (status) {
    case '正常':
      return <Badge className="text-xs bg-emerald-500">{status}</Badge>;
    case '不足':
      return <Badge className="text-xs bg-amber-500">{status}</Badge>;
    case '紧缺':
      return <Badge className="text-xs bg-red-500">{status}</Badge>;
    case '超储':
      return <Badge className="text-xs bg-blue-500">{status}</Badge>;
    default:
      return <Badge variant="outline" className="text-xs">{status}</Badge>;
  }
}

export default function HrpMaterialInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(INITIAL_ITEMS);
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [warehouseFilter, setWarehouseFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<InventoryItem | null>(null);
  const [showStocktakeDialog, setShowStocktakeDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    spec: '',
    unit: '个',
    category: '医用耗材',
    warehouse: '中心库',
    stock: '',
    safety: '10',
    price: '',
    supplier: '',
  });

  const materialOptions = useMemo(() => {
    const fromStock = items.map((m) => ({ id: m.id, name: m.name }));
    const all = [...fromStock, ...SEED_MATERIALS];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  }, [items]);

  const MaterialNameSelect = SearchableSelect as unknown as React.FC<{
    items: { id: string; name: string }[];
    value: string;
    onChange: (v: { id: string; name: string } | { id: string; name: string }[]) => void;
    searchKeys: string[];
    labelKey: string;
    valueKey: string;
    placeholder?: string;
    allowCreate?: boolean;
    onCreate?: (keyword: string) => void;
  }>;

  const filtered = items.filter((item) => {
    if (searchText && !item.name.includes(searchText) && !item.code.includes(searchText)) return false;
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (warehouseFilter !== 'all' && item.warehouse !== warehouseFilter) return false;
    const status = getStatus(item.stock, item.safety);
    if (statusFilter !== 'all' && status !== statusFilter) return false;
    return true;
  });

  const lowStockCount = items.filter((m) => {
    const s = getStatus(m.stock, m.safety);
    return s === '不足' || s === '紧缺';
  }).length;
  const totalValue = items.reduce((sum, m) => sum + m.stock * m.price, 0);

  const openAdd = () => {
    setEditingItem(null);
    setFormData({
      code: `M${String(items.length + 1).padStart(4, '0')}`,
      name: '',
      spec: '',
      unit: '个',
      category: '医用耗材',
      warehouse: '中心库',
      stock: '',
      safety: '10',
      price: '',
      supplier: '',
    });
    setShowEditDialog(true);
  };

  const openEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setFormData({
      code: item.code,
      name: item.name,
      spec: item.spec,
      unit: item.unit,
      category: item.category,
      warehouse: item.warehouse,
      stock: String(item.stock),
      safety: String(item.safety),
      price: String(item.price),
      supplier: item.supplier,
    });
    setShowEditDialog(true);
  };

  const handleSubmit = () => {
    if (!formData.name.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    const stock = Number(formData.stock) || 0;
    const safety = Number(formData.safety) || 0;
    const price = Number(formData.price) || 0;

    if (editingItem) {
      setItems((prev) =>
        prev.map((m) =>
          m.id === editingItem.id
            ? { ...m, ...formData, stock, safety, price }
            : m
        )
      );
      toast.success('物资信息已更新');
    } else {
      const newItem: InventoryItem = {
        id: `mat-${Date.now()}`,
        ...formData,
        stock,
        safety,
        price,
      };
      setItems((prev) => [...prev, newItem]);
      toast.success('物资已添加');
    }
    setShowEditDialog(false);
  };

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['物资编码', '名称', '规格', '单位', '分类', '仓库', '库存', '安全库存', '单价', '金额', '状态', '供应商'];
    const rows = filtered.map((m) => [
      m.code, m.name, m.spec, m.unit, m.category, m.warehouse,
      m.stock, m.safety, m.price, m.stock * m.price, getStatus(m.stock, m.safety), m.supplier,
    ]);
    const csv = [headers, ...rows].map((r) => r.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `物资库存_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('已导出 CSV');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">物资库存</h1>
            <p className="text-sm text-slate-500">HRP 物资库存管理</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button variant="outline" size="sm" onClick={() => setShowStocktakeDialog(true)}>
            <ClipboardCheck className="w-4 h-4 mr-1" />
            盘点
          </Button>
          <Button size="sm" onClick={openAdd}>
            <Plus className="w-4 h-4 mr-1" />
            新增物资
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="text-sm text-slate-500 mb-1">物资种类</div>
            <div className="text-2xl font-bold text-slate-800">{items.length}</div>
            <div className="text-xs text-slate-400 mt-1">在库物资</div>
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
            <div className="text-sm text-slate-500 mb-1">仓库数量</div>
            <div className="text-2xl font-bold text-blue-600">
              {new Set(items.map((i) => i.warehouse)).size}
            </div>
            <div className="text-xs text-slate-400 mt-1">在用仓库</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">分类：</span>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-8 w-32 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                {CATEGORIES.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">仓库：</span>
            <Select value={warehouseFilter} onValueChange={setWarehouseFilter}>
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                {WAREHOUSES.map((w) => (
                  <SelectItem key={w} value={w}>{w}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">状态：</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-24 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部</SelectItem>
                <SelectItem value="正常">正常</SelectItem>
                <SelectItem value="不足">不足</SelectItem>
                <SelectItem value="紧缺">紧缺</SelectItem>
                <SelectItem value="超储">超储</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                className="h-8 w-56 text-sm pl-8"
                placeholder="搜索物资名称/编码..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Package className="w-4 h-4 text-blue-600" />
            库存明细
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>物资编码</TableHead>
                <TableHead>名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>仓库</TableHead>
                <TableHead className="text-center">单位</TableHead>
                <TableHead className="text-right">库存</TableHead>
                <TableHead className="text-right">安全库存</TableHead>
                <TableHead className="text-right">单价</TableHead>
                <TableHead className="text-center">状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={11} className="text-center py-10 text-slate-400">
                    <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    暂无物资数据，点击「新增物资」添加
                  </TableCell>
                </TableRow>
              )}
              {filtered.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                  <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.spec || '-'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.category}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.warehouse}</TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{item.unit}</TableCell>
                  <TableCell className="text-right font-medium">{item.stock}</TableCell>
                  <TableCell className="text-right text-slate-500">{item.safety}</TableCell>
                  <TableCell className="text-right text-slate-600">¥{item.price.toFixed(2)}</TableCell>
                  <TableCell className="text-center">{getStatusBadge(getStatus(item.stock, item.safety))}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(item)}>
                      <Eye className="w-3 h-3 mr-1" />查看
                    </Button>
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-600" onClick={() => openEdit(item)}>
                      <Edit2 className="w-3 h-3 mr-1" />编辑
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingItem ? '编辑物资' : '新增物资'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">物资编码</Label>
                <Input className="h-9 text-sm" value={formData.code} onChange={(e) => setFormData({ ...formData, code: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">分类</Label>
                <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialOptions}
                value={editingItem?.id || ''}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setFormData((prev) => ({ ...prev, name: item.name }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => setFormData((prev) => ({ ...prev, name: kw }))}
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="规格型号" value={formData.spec} onChange={(e) => setFormData({ ...formData, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={formData.unit} onChange={(e) => setFormData({ ...formData, unit: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">仓库</Label>
                <Select value={formData.warehouse} onValueChange={(v) => setFormData({ ...formData, warehouse: v })}>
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
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">库存数量</Label>
                <Input className="h-9 text-sm" type="number" value={formData.stock} onChange={(e) => setFormData({ ...formData, stock: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">安全库存</Label>
                <Input className="h-9 text-sm" type="number" value={formData.safety} onChange={(e) => setFormData({ ...formData, safety: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价(元)</Label>
                <Input className="h-9 text-sm" type="number" value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">供应商</Label>
              <Input className="h-9 text-sm" placeholder="供应商名称" value={formData.supplier} onChange={(e) => setFormData({ ...formData, supplier: e.target.value })} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleSubmit}>{editingItem ? '保存修改' : '确认添加'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 详情弹窗 */}
      <Dialog open={!!showDetailDialog} onOpenChange={(o) => !o && setShowDetailDialog(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>物资详情</DialogTitle>
          </DialogHeader>
          {showDetailDialog && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资编码</div>
                  <div className="text-sm font-mono">{showDetailDialog.code}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">分类</div>
                  <div className="text-sm">{showDetailDialog.category}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">物资名称</div>
                  <div className="text-sm font-medium">{showDetailDialog.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">规格</div>
                  <div className="text-sm">{showDetailDialog.spec || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">仓库</div>
                  <div className="text-sm">{showDetailDialog.warehouse}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单位</div>
                  <div className="text-sm">{showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">当前库存</div>
                  <div className="text-sm font-bold">{showDetailDialog.stock} {showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">安全库存</div>
                  <div className="text-sm">{showDetailDialog.safety} {showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单价</div>
                  <div className="text-sm">¥{showDetailDialog.price.toFixed(2)}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">状态</div>
                  {getStatusBadge(getStatus(showDetailDialog.stock, showDetailDialog.safety))}
                </div>
                {showDetailDialog.supplier && (
                  <div className="col-span-2">
                    <div className="text-xs text-slate-400 mb-1">供应商</div>
                    <div className="text-sm">{showDetailDialog.supplier}</div>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
            <Button onClick={() => {
              const m = showDetailDialog;
              setShowDetailDialog(null);
              if (m) openEdit(m);
            }}>
              <Edit2 className="w-4 h-4 mr-1" />
              编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 盘点弹窗 */}
      <Dialog open={showStocktakeDialog} onOpenChange={setShowStocktakeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>库存盘点</DialogTitle>
            <DialogDescription>
              共 {items.length} 种物资，库存总金额 ¥{totalValue.toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">物资种类</span>
              <span className="font-medium">{items.length} 种</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">正常</span>
              <span className="font-medium text-emerald-600">{items.filter((m) => getStatus(m.stock, m.safety) === '正常').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">不足/紧缺</span>
              <span className="font-medium text-amber-600">{lowStockCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">超储</span>
              <span className="font-medium text-blue-600">{items.filter((m) => getStatus(m.stock, m.safety) === '超储').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">盘点时间</span>
              <span className="font-medium">{new Date().toLocaleString('zh-CN')}</span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowStocktakeDialog(false)}>取消</Button>
            <Button onClick={() => { toast.success('盘点完成'); setShowStocktakeDialog(false); }}>
              确认盘点
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
