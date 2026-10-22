import { useState, useMemo } from 'react';
import {
  Package,
  Search,
  Plus,
  ClipboardCheck,
  ShoppingCart,
  AlertTriangle,
  Filter,
  Download,
  Eye,
  Edit2,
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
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

interface Material {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  stock: number;
  safety: number;
  price: number;
}

interface PurchaseOrder {
  id: string;
  code: string;
  name: string;
  qty: number;
  price: number;
  applicant: string;
  applicantId?: string;
  department: string;
  applyDate: string;
  status: '待审批' | '已审批' | '已入库' | '已驳回';
  reason?: string;
  expectDate?: string;
}

const MATERIALS: Material[] = [];
const PURCHASE_ORDERS: PurchaseOrder[] = [];

const PURCHASE_STATUS_COLORS: Record<string, string> = {
  '待审批': 'bg-amber-500',
  '已审批': 'bg-blue-500',
  '已入库': 'bg-emerald-500',
  '已驳回': 'bg-red-500',
};

const CATEGORIES = ['医用耗材', '医疗器械', '消毒用品', '办公用品', '其他'];

const SEED_MATERIALS = [
  { id: 's1', name: '一次性注射器' },
  { id: 's2', name: '无菌手套' },
  { id: 's3', name: '医用纱布敷料' },
  { id: 's4', name: '动脉留置针' },
  { id: 's5', name: '静脉留置针' },
  { id: 's6', name: '一次性引流袋' },
  { id: 's7', name: '医用口罩' },
  { id: 's8', name: '一次性手术衣' },
  { id: 's9', name: '医用棉签' },
  { id: 's10', name: '碘伏消毒液' },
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

export default function MaterialPage() {
  const [activeTab, setActiveTab] = useState('inventory');
  const [searchText, setSearchText] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [materials, setMaterials] = useState<Material[]>(MATERIALS);
  const [purchaseOrders, setPurchaseOrders] = useState<PurchaseOrder[]>(PURCHASE_ORDERS);

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState<Material | null>(null);
  const [showPurchaseDialog, setShowPurchaseDialog] = useState(false);
  const [showStocktakeDialog, setShowStocktakeDialog] = useState(false);
  const [editingMaterial, setEditingMaterial] = useState<Material | null>(null);

  const [materialForm, setMaterialForm] = useState({
    code: '',
    name: '',
    spec: '',
    unit: '个',
    category: '医用耗材',
    stock: '',
    safety: '',
    price: '',
  });

  const [purchaseForm, setPurchaseForm] = useState({
    material: '',
    materialId: '',
    qty: '',
    price: '',
    applicant: '',
    applicantId: '',
    department: '',
    reason: '',
    expectDate: '',
  });

  // 物资名称候选
  const materialNameOptions = useMemo(() => {
    const fromStock = materials.map((m) => ({ id: m.id, name: m.name }));
    const all = [...fromStock, ...SEED_MATERIALS];
    const seen = new Set<string>();
    return all.filter((item) => {
      if (seen.has(item.name)) return false;
      seen.add(item.name);
      return true;
    });
  }, [materials]);

  const filteredMaterials = materials.filter((m) => {
    if (searchText && !m.name.includes(searchText) && !m.code.includes(searchText)) return false;
    if (categoryFilter !== 'all' && m.category !== categoryFilter) return false;
    const status = getStatus(m.stock, m.safety);
    if (statusFilter !== 'all' && status !== statusFilter) return false;
    return true;
  });

  const lowStockCount = materials.filter((m) => {
    const s = getStatus(m.stock, m.safety);
    return s === '不足' || s === '紧缺';
  }).length;
  const totalValue = materials.reduce((sum, m) => sum + m.stock * m.price, 0);

  // Typed Select wrappers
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

  const openAddMaterial = () => {
    setEditingMaterial(null);
    setMaterialForm({
      code: `M${String(materials.length + 1).padStart(3, '0')}`,
      name: '',
      spec: '',
      unit: '个',
      category: '医用耗材',
      stock: '',
      safety: '10',
      price: '',
    });
    setShowEditDialog(true);
  };

  const openEditMaterial = (m: Material) => {
    setEditingMaterial(m);
    setMaterialForm({
      code: m.code,
      name: m.name,
      spec: m.spec,
      unit: m.unit,
      category: m.category,
      stock: String(m.stock),
      safety: String(m.safety),
      price: String(m.price),
    });
    setShowEditDialog(true);
  };

  const handleMaterialSubmit = () => {
    if (!materialForm.name.trim()) {
      toast.error('请输入物资名称');
      return;
    }
    const stock = Number(materialForm.stock) || 0;
    const safety = Number(materialForm.safety) || 0;
    const price = Number(materialForm.price) || 0;

    if (editingMaterial) {
      setMaterials((prev) =>
        prev.map((m) =>
          m.id === editingMaterial.id
            ? {
                ...m,
                code: materialForm.code,
                name: materialForm.name,
                spec: materialForm.spec,
                unit: materialForm.unit,
                category: materialForm.category,
                stock,
                safety,
                price,
              }
            : m
        )
      );
      toast.success('物资信息已更新');
    } else {
      const newMat: Material = {
        id: `mat-${Date.now()}`,
        code: materialForm.code,
        name: materialForm.name,
        spec: materialForm.spec,
        unit: materialForm.unit,
        category: materialForm.category,
        stock,
        safety,
        price,
      };
      setMaterials((prev) => [...prev, newMat]);
      toast.success('物资已添加');
    }
    setShowEditDialog(false);
  };

  const handlePurchaseSubmit = () => {
    const qty = Number(purchaseForm.qty);
    const price = Number(purchaseForm.price);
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
      id: `po-${Date.now()}`,
      code: `PO-${new Date().getFullYear()}-${String(purchaseOrders.length + 1).padStart(3, '0')}`,
      name: purchaseForm.material,
      qty,
      price,
      applicant: purchaseForm.applicant,
      applicantId: purchaseForm.applicantId,
      department: purchaseForm.department,
      applyDate: new Date().toISOString().split('T')[0],
      status: '待审批',
      reason: purchaseForm.reason,
      expectDate: purchaseForm.expectDate,
    };
    setPurchaseOrders((prev) => [newOrder, ...prev]);
    toast.success('采购申请已提交');
    setShowPurchaseDialog(false);
    setPurchaseForm({ material: '', materialId: '', qty: '', price: '', applicant: '', applicantId: '', department: '', reason: '', expectDate: '' });
  };

  const handleExport = () => {
    if (filteredMaterials.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['物资编码', '名称', '规格', '单位', '分类', '库存数量', '安全库存', '单价(元)', '金额(元)', '状态'];
    const rows = filteredMaterials.map((m) => [
      m.code, m.name, m.spec, m.unit, m.category,
      m.stock, m.safety, m.price, m.stock * m.price, getStatus(m.stock, m.safety),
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
            <h1 className="text-xl font-bold text-slate-800">物资管理</h1>
            <p className="text-sm text-slate-500">HRP 物资库存 · 采购管理</p>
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
          <Button variant="outline" size="sm" onClick={() => setShowPurchaseDialog(true)}>
            <ShoppingCart className="w-4 h-4 mr-1" />
            采购申请
          </Button>
          <Button size="sm" onClick={openAddMaterial}>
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
            <div className="text-2xl font-bold text-slate-800">{materials.length}</div>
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
            <div className="text-sm text-slate-500 mb-1">待审批采购</div>
            <div className="text-2xl font-bold text-blue-600">
              {purchaseOrders.filter((p) => p.status === '待审批').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">采购申请</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="inventory">物资库存</TabsTrigger>
          <TabsTrigger value="purchase">采购申请</TabsTrigger>
        </TabsList>

        <TabsContent value="inventory" className="mt-4">
          {/* 筛选栏 */}
          <Card className="overflow-hidden mb-4">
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

          {/* 库存列表 */}
          <Card className="overflow-hidden">
            <CardHeader className="py-3 px-4 border-b border-slate-200">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Package className="w-4 h-4 text-blue-600" />
                物资库存列表
                <Badge variant="secondary" className="ml-auto text-xs">
                  共 {filteredMaterials.length} 条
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
                    <TableHead className="text-center">单位</TableHead>
                    <TableHead className="text-right">库存</TableHead>
                    <TableHead className="text-right">安全库存</TableHead>
                    <TableHead className="text-right">单价</TableHead>
                    <TableHead className="text-center">状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMaterials.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={10} className="text-center py-10 text-slate-400">
                        <Package className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无物资数据，点击「新增物资」添加
                      </TableCell>
                    </TableRow>
                  )}
                  {filteredMaterials.map((m) => (
                    <TableRow key={m.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{m.code}</TableCell>
                      <TableCell className="font-medium text-slate-800">{m.name}</TableCell>
                      <TableCell className="text-sm text-slate-600">{m.spec || '-'}</TableCell>
                      <TableCell className="text-sm text-slate-600">{m.category}</TableCell>
                      <TableCell className="text-center text-sm text-slate-600">{m.unit}</TableCell>
                      <TableCell className="text-right font-medium">{m.stock}</TableCell>
                      <TableCell className="text-right text-slate-500">{m.safety}</TableCell>
                      <TableCell className="text-right text-slate-600">¥{m.price.toFixed(2)}</TableCell>
                      <TableCell className="text-center">{getStatusBadge(getStatus(m.stock, m.safety))}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => setShowDetailDialog(m)}>
                          <Eye className="w-3 h-3 mr-1" />查看
                        </Button>
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-slate-600" onClick={() => openEditMaterial(m)}>
                          <Edit2 className="w-3 h-3 mr-1" />编辑
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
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
                <Badge variant="secondary" className="ml-auto text-xs">
                  共 {purchaseOrders.length} 条
                </Badge>
              </CardTitle>
            </CardHeader>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead className="w-32">申请单号</TableHead>
                    <TableHead>物资名称</TableHead>
                    <TableHead className="text-center">数量</TableHead>
                    <TableHead>申请人</TableHead>
                    <TableHead className="text-center">申请日期</TableHead>
                    <TableHead className="text-center">状态</TableHead>
                    <TableHead className="text-right w-28">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {purchaseOrders.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-10 text-slate-400">
                        <ShoppingCart className="w-10 h-10 mx-auto mb-2 opacity-30" />
                        暂无采购申请，点击「采购申请」新建
                      </TableCell>
                    </TableRow>
                  )}
                  {purchaseOrders.map((order) => (
                    <TableRow key={order.id} className="hover:bg-slate-50">
                      <TableCell className="font-mono text-xs text-slate-500">{order.code}</TableCell>
                      <TableCell className="font-medium text-slate-800">{order.name}</TableCell>
                      <TableCell className="text-center text-slate-700">{order.qty}</TableCell>
                      <TableCell className="text-slate-600">{order.applicant}</TableCell>
                      <TableCell className="text-center text-sm text-slate-500">{order.applyDate}</TableCell>
                      <TableCell className="text-center">
                        <Badge
                          variant="outline"
                          className={`text-xs ${PURCHASE_STATUS_COLORS[order.status]}`}
                        >
                          {order.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600">
                          查看
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 新增/编辑物资弹窗 */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editingMaterial ? '编辑物资' : '新增物资'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">物资编码</Label>
                <Input className="h-9 text-sm" value={materialForm.code} onChange={(e) => setMaterialForm({ ...materialForm, code: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">物资分类</Label>
                <Select value={materialForm.category} onValueChange={(v) => setMaterialForm({ ...materialForm, category: v })}>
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
                items={materialNameOptions}
                value={editingMaterial?.id || ''}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setMaterialForm((prev) => ({ ...prev, name: item.name }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setMaterialForm((prev) => ({ ...prev, name: kw }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input className="h-9 text-sm" placeholder="如：5ml" value={materialForm.spec} onChange={(e) => setMaterialForm({ ...materialForm, spec: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Input className="h-9 text-sm" placeholder="个/盒/支" value={materialForm.unit} onChange={(e) => setMaterialForm({ ...materialForm, unit: e.target.value })} />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">库存数量</Label>
                <Input className="h-9 text-sm" type="number" value={materialForm.stock} onChange={(e) => setMaterialForm({ ...materialForm, stock: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">安全库存</Label>
                <Input className="h-9 text-sm" type="number" value={materialForm.safety} onChange={(e) => setMaterialForm({ ...materialForm, safety: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价(元)</Label>
                <Input className="h-9 text-sm" type="number" value={materialForm.price} onChange={(e) => setMaterialForm({ ...materialForm, price: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEditDialog(false)}>取消</Button>
            <Button onClick={handleMaterialSubmit}>{editingMaterial ? '保存修改' : '确认添加'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 物资详情弹窗 */}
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
                  <div className="text-sm font-medium text-slate-800">{showDetailDialog.name}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">规格</div>
                  <div className="text-sm">{showDetailDialog.spec || '-'}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单位</div>
                  <div className="text-sm">{showDetailDialog.unit}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">单价</div>
                  <div className="text-sm">¥{showDetailDialog.price.toFixed(2)}</div>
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
                  <div className="text-xs text-slate-400 mb-1">库存状态</div>
                  {getStatusBadge(getStatus(showDetailDialog.stock, showDetailDialog.safety))}
                </div>
                <div>
                  <div className="text-xs text-slate-400 mb-1">库存金额</div>
                  <div className="text-sm font-medium">¥{(showDetailDialog.stock * showDetailDialog.price).toFixed(2)}</div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDetailDialog(null)}>关闭</Button>
            <Button onClick={() => {
              const m = showDetailDialog;
              setShowDetailDialog(null);
              if (m) openEditMaterial(m);
            }}>
              <Edit2 className="w-4 h-4 mr-1" />
              编辑
            </Button>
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
              <Label className="text-xs">申请部门</Label>
              <Select value={purchaseForm.department || '护理部'} onValueChange={(v) => setPurchaseForm({ ...purchaseForm, department: v })}>
                <SelectTrigger className="h-9 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="护理部">护理部</SelectItem>
                  <SelectItem value="手术室">手术室</SelectItem>
                  <SelectItem value="ICU">ICU</SelectItem>
                  <SelectItem value="检验科">检验科</SelectItem>
                  <SelectItem value="心内科">心内科</SelectItem>
                  <SelectItem value="呼吸内科">呼吸内科</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">物资名称</Label>
              <MaterialNameSelect
                items={materialNameOptions}
                value={purchaseForm.materialId}
                onChange={(v) => {
                  const item = v as { id: string; name: string };
                  setPurchaseForm((prev) => ({ ...prev, material: item.name, materialId: item.id }));
                }}
                searchKeys={['name']}
                labelKey="name"
                valueKey="id"
                placeholder="搜索或输入物资名称"
                allowCreate
                onCreate={(kw) => {
                  setPurchaseForm((prev) => ({ ...prev, material: kw, materialId: `custom-${Date.now()}` }));
                }}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">申请数量</Label>
                <Input className="h-9 text-sm" type="number" placeholder="请输入数量" value={purchaseForm.qty} onChange={(e) => setPurchaseForm({ ...purchaseForm, qty: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">预计单价</Label>
                <Input className="h-9 text-sm" type="number" placeholder="元" value={purchaseForm.price} onChange={(e) => setPurchaseForm({ ...purchaseForm, price: e.target.value })} />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">需求日期</Label>
              <Input className="h-9 text-sm" type="date" value={purchaseForm.expectDate} onChange={(e) => setPurchaseForm({ ...purchaseForm, expectDate: e.target.value })} />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">申请理由</Label>
              <textarea
                className="w-full min-h-[60px] px-3 py-2 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 resize-none"
                placeholder="请说明采购理由..."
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

      {/* 盘点弹窗 */}
      <Dialog open={showStocktakeDialog} onOpenChange={setShowStocktakeDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>库存盘点</DialogTitle>
            <DialogDescription>
              共 {materials.length} 种物资，库存总金额 ¥{totalValue.toLocaleString()}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">物资种类</span>
              <span className="font-medium">{materials.length} 种</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">正常</span>
              <span className="font-medium text-emerald-600">{materials.filter((m) => getStatus(m.stock, m.safety) === '正常').length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">不足/紧缺</span>
              <span className="font-medium text-amber-600">{lowStockCount}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-slate-500">超储</span>
              <span className="font-medium text-blue-600">{materials.filter((m) => getStatus(m.stock, m.safety) === '超储').length}</span>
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
