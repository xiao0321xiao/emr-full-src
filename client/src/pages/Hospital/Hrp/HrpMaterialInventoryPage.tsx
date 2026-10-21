import { useState } from 'react';
import { Package, Search, Plus, Eye, Edit, Trash2, Download, AlertTriangle, CheckCircle, Box, Layers } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@client/src/components/ui/alert-dialog';

const MOCK_MATERIALS = [
  { id: 'MAT001', name: '一次性注射器 5ml', spec: '5ml×100支/盒', category: '耗材', unit: '盒', stock: 850, minStock: 200, price: 45.00, supplier: '国药集团', status: 'normal' },
  { id: 'MAT002', name: '一次性口罩', spec: '50只/盒', category: '耗材', unit: '盒', stock: 3200, minStock: 500, price: 28.00, supplier: '3M中国', status: 'normal' },
  { id: 'MAT003', name: '医用手套 M号', spec: '100只/盒', category: '耗材', unit: '盒', stock: 150, minStock: 300, price: 35.00, supplier: '英科医疗', status: 'low' },
  { id: 'MAT004', name: '碘伏消毒液', spec: '500ml/瓶', category: '消毒用品', unit: '瓶', stock: 280, minStock: 100, price: 15.00, supplier: '利尔康', status: 'normal' },
  { id: 'MAT005', name: '医用纱布', spec: '100片/包', category: '敷料', unit: '包', stock: 95, minStock: 150, price: 22.00, supplier: '振德医疗', status: 'low' },
  { id: 'MAT006', name: '一次性输液器', spec: '25套/盒', category: '耗材', unit: '盒', stock: 420, minStock: 100, price: 52.00, supplier: '威高集团', status: 'normal' },
  { id: 'MAT007', name: '医用棉签', spec: '50支/包×20包', category: '敷料', unit: '箱', stock: 180, minStock: 50, price: 65.00, supplier: '振德医疗', status: 'normal' },
  { id: 'MAT008', name: '一次性手术衣', spec: '50件/箱', category: '手术用品', unit: '箱', stock: 0, minStock: 30, price: 280.00, supplier: '奥美医疗', status: 'outofstock' },
  { id: 'MAT009', name: '医用垃圾袋', spec: '100只/卷', category: '后勤物资', unit: '卷', stock: 560, minStock: 100, price: 38.00, supplier: '得力医疗', status: 'normal' },
  { id: 'MAT010', name: '酒精棉球', spec: '100粒/瓶', category: '消毒用品', unit: '瓶', stock: 45, minStock: 80, price: 18.00, supplier: '利尔康', status: 'low' },
  { id: 'MAT011', name: '心电电极片', spec: '50片/包', category: '检查用品', unit: '包', stock: 320, minStock: 100, price: 85.00, supplier: '理邦仪器', status: 'normal' },
  { id: 'MAT012', name: '一次性手套 L号', spec: '100只/盒', category: '耗材', unit: '盒', stock: 220, minStock: 300, price: 35.00, supplier: '英科医疗', status: 'low' },
];

export default function HrpMaterialInventoryPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [materials, setMaterials] = useState(MOCK_MATERIALS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_MATERIALS[0] | null>(null);

  const filtered = materials.filter((m) => {
    const matchKw = m.name.includes(search) || m.id.includes(search) || m.supplier.includes(search);
    const matchCategory = categoryFilter === 'all' || m.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || m.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      normal: { label: '正常', className: 'bg-emerald-100 text-emerald-700' },
      low: { label: '库存低', className: 'bg-amber-100 text-amber-700' },
      outofstock: { label: '缺货', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.normal;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (m: typeof MOCK_MATERIALS[0]) => toast.info(`查看 ${m.name} 库存详情`);
  const handleEdit = (m: typeof MOCK_MATERIALS[0]) => toast.success(`编辑 ${m.name} 库存信息`);
  const handleAdd = () => toast.success('打开新增物资');
  const handleExport = () => toast.success('物资库存已导出');
  const handleCheck = () => toast.success('库存盘点已启动');

  const confirmDelete = () => {
    if (deleteTarget) {
      setMaterials((prev) => prev.filter((m) => m.id !== deleteTarget.id));
      toast.success(`已删除物资 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const categories = Array.from(new Set(materials.map((m) => m.category)));
  const lowCount = materials.filter((m) => m.status === 'low').length;
  const outCount = materials.filter((m) => m.status === 'outofstock').length;
  const totalValue = materials.reduce((s, m) => s + m.price * m.stock, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-amber-600 flex items-center justify-center">
            <Package className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">物资库存</h1>
            <p className="text-sm text-slate-500">医院物资库存管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleCheck}>
            <Layers className="w-4 h-4 mr-1" /> 库存盘点
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增物资
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Box className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{materials.length}</div><div className="text-xs text-slate-500">物资种类</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{(totalValue / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">库存总值</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{lowCount}</div><div className="text-xs text-slate-500">库存预警</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{outCount}</div><div className="text-xs text-slate-500">缺货</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索物资名称/编号/供应商" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="分类" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="normal">正常</SelectItem>
              <SelectItem value="low">库存低</SelectItem>
              <SelectItem value="outofstock">缺货</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            物资列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 种</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>物资名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>单位</TableHead>
                <TableHead>当前库存</TableHead>
                <TableHead>最低库存</TableHead>
                <TableHead>单价(元)</TableHead>
                <TableHead>供应商</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((m) => (
                <TableRow key={m.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{m.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{m.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{m.spec}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{m.category}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{m.unit}</TableCell>
                  <TableCell className={`text-sm font-medium ${m.stock === 0 ? 'text-red-600' : m.stock < m.minStock ? 'text-amber-600' : 'text-slate-700'}`}>
                    {m.stock} {m.unit}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{m.minStock}</TableCell>
                  <TableCell className="text-sm text-slate-700">¥{m.price.toFixed(2)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{m.supplier}</TableCell>
                  <TableCell>{getStatusBadge(m.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(m)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(m)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(m)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除物资</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除物资 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
