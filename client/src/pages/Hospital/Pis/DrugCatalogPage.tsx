import { useState } from 'react';
import { BookOpen, Search, Plus, Eye, Edit, Trash2, Download, Pill, AlertTriangle, CheckCircle, Package } from 'lucide-react';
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

const MOCK_DRUGS = [
  { id: 'DRUG001', name: '阿莫西林胶囊', spec: '0.25g×24粒', category: '抗生素', manufacturer: '华北制药', price: 25.80, stock: 500, status: 'active', dosage: '口服', otc: false },
  { id: 'DRUG002', name: '布洛芬缓释胶囊', spec: '0.3g×20粒', category: '解热镇痛', manufacturer: '中美史克', price: 18.50, stock: 320, status: 'active', dosage: '口服', otc: true },
  { id: 'DRUG003', name: '硝苯地平控释片', spec: '30mg×7片', category: '心血管', manufacturer: '拜耳医药', price: 45.60, stock: 180, status: 'active', dosage: '口服', otc: false },
  { id: 'DRUG004', name: '阿司匹林肠溶片', spec: '100mg×30片', category: '心血管', manufacturer: '拜耳医药', price: 15.80, stock: 450, status: 'active', dosage: '口服', otc: true },
  { id: 'DRUG005', name: '奥美拉唑肠溶胶囊', spec: '20mg×14粒', category: '消化系统', manufacturer: '阿斯利康', price: 38.00, stock: 220, status: 'active', dosage: '口服', otc: false },
  { id: 'DRUG006', name: '头孢克肟分散片', spec: '100mg×6片', category: '抗生素', manufacturer: '石药集团', price: 32.00, stock: 150, status: 'active', dosage: '口服', otc: false },
  { id: 'DRUG007', name: '氨溴索口服溶液', spec: '100ml:0.6g', category: '呼吸系统', manufacturer: '勃林格殷格翰', price: 22.00, stock: 280, status: 'active', dosage: '口服', otc: true },
  { id: 'DRUG008', name: '氯雷他定片', spec: '10mg×6片', category: '抗过敏', manufacturer: '扬子江药业', price: 15.00, stock: 400, status: 'active', dosage: '口服', otc: true },
  { id: 'DRUG009', name: '二甲双胍缓释片', spec: '0.5g×30片', category: '内分泌', manufacturer: '中美上海施贵宝', price: 28.00, stock: 360, status: 'active', dosage: '口服', otc: false },
  { id: 'DRUG010', name: '左氧氟沙星注射液', spec: '0.5g:100ml', category: '抗生素', manufacturer: '第一三共', price: 58.00, stock: 90, status: 'active', dosage: '静脉滴注', otc: false },
  { id: 'DRUG011', name: '甲钴胺片', spec: '0.5mg×20片', category: '神经系统', manufacturer: '卫材药业', price: 35.00, stock: 0, status: 'outofstock', dosage: '口服', otc: false },
  { id: 'DRUG012', name: '地高辛片', spec: '0.25mg×30片', category: '心血管', manufacturer: '赛诺菲', price: 52.00, stock: 60, status: 'active', dosage: '口服', otc: false },
];

export default function DrugCatalogPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drugs, setDrugs] = useState(MOCK_DRUGS);
  const [deleteTarget, setDeleteTarget] = useState<typeof MOCK_DRUGS[0] | null>(null);

  const filtered = drugs.filter((d) => {
    const matchKw = d.name.includes(search) || d.manufacturer.includes(search) || d.id.includes(search);
    const matchCategory = categoryFilter === 'all' || d.category === categoryFilter;
    const matchStatus = statusFilter === 'all' || d.status === statusFilter;
    return matchKw && matchCategory && matchStatus;
  });

  const getStatusBadge = (status: string, otc: boolean) => {
    if (status === 'outofstock') return <Badge className="text-xs bg-red-100 text-red-700">缺货</Badge>;
    if (otc) return <Badge className="text-xs bg-green-100 text-green-700">OTC</Badge>;
    return <Badge className="text-xs bg-blue-100 text-blue-700">处方药</Badge>;
  };

  const handleView = (d: typeof MOCK_DRUGS[0]) => toast.info(`查看药品 ${d.name} 详情`);
  const handleEdit = (d: typeof MOCK_DRUGS[0]) => toast.success(`编辑药品 ${d.name} 信息`);
  const handleAdd = () => toast.success('打开新增药品');
  const handleExport = () => toast.success('药品目录已导出');
  const handleBatchImport = () => toast.success('药品批量导入已启动');

  const confirmDelete = () => {
    if (deleteTarget) {
      setDrugs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      toast.success(`已删除药品 ${deleteTarget.name}`);
      setDeleteTarget(null);
    }
  };

  const categories = Array.from(new Set(drugs.map((d) => d.category)));
  const activeCount = drugs.filter((d) => d.status === 'active').length;
  const otcCount = drugs.filter((d) => d.otc).length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <BookOpen className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">药品目录</h1>
            <p className="text-sm text-slate-500">药品字典维护与管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBatchImport}>
            <Package className="w-4 h-4 mr-1" /> 批量导入
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" /> 新增药品
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center"><Pill className="w-4 h-4 text-indigo-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{drugs.length}</div><div className="text-xs text-slate-500">药品总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{activeCount}</div><div className="text-xs text-slate-500">在售药品</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center"><BookOpen className="w-4 h-4 text-green-600" /></div>
              <div><div className="text-xl font-bold text-green-600">{otcCount}</div><div className="text-xs text-slate-500">OTC药品</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{drugs.filter((d) => d.status === 'outofstock').length}</div><div className="text-xs text-slate-500">缺货药品</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索药品名称/厂家/编号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="药品分类" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="active">在售</SelectItem>
              <SelectItem value="outofstock">缺货</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            药品列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 种</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>药品名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>生产厂家</TableHead>
                <TableHead>给药途径</TableHead>
                <TableHead>单价</TableHead>
                <TableHead>库存</TableHead>
                <TableHead>类别</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{d.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{d.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{d.spec}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{d.category}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{d.manufacturer}</TableCell>
                  <TableCell className="text-sm text-slate-600">{d.dosage}</TableCell>
                  <TableCell className="text-sm text-slate-700">¥{d.price.toFixed(2)}</TableCell>
                  <TableCell className={`text-sm ${d.stock === 0 ? 'text-red-600 font-medium' : 'text-slate-600'}`}>{d.stock}</TableCell>
                  <TableCell>{getStatusBadge(d.status, d.otc)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleView(d)} aria-label="查看">
                        <Eye size={14} className="text-blue-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEdit(d)} aria-label="编辑">
                        <Edit size={14} className="text-amber-600" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setDeleteTarget(d)} aria-label="删除">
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
            <AlertDialogTitle>确认删除药品</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除药品 <span className="font-medium text-slate-800">{deleteTarget?.name}</span> 吗？此操作不可撤销。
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
