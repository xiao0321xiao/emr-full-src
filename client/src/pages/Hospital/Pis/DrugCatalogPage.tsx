import { useState, useMemo, useEffect } from 'react';
import { BookOpen, Search, Plus, Eye, Edit, Trash2, Download, Pill, AlertTriangle, CheckCircle, Package, X } from 'lucide-react';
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
import { ComboboxSelect } from '@client/src/components/ui/combobox-select';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import { DRUG_SPEC_LIST, type DrugSpecItem } from '@client/src/data/drugs';
import { useMixedDrugSearch } from '@client/src/utils/drug-mixed-search';

function formatCurrency(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '0.00';
  return value.toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

const CATEGORIES = [
  '抗精神病药', '抗抑郁药', '心境稳定剂', '抗焦虑药',
  '抗生素', '心血管', '消化系统', '呼吸系统',
  '内分泌', '解热镇痛', '抗过敏', '维生素',
  '皮肤科', '五官科', '泌尿系统', '血液系统',
];

function genDrugId(): string {
  return 'DRG' + Date.now().toString(36).toUpperCase() + Math.random().toString(36).slice(2, 6).toUpperCase();
}

type DrugRow = DrugSpecItem & { status: string; otc: boolean };

function toDrugRow(drug: DrugSpecItem): DrugRow {
  return {
    ...drug,
    status: drug.stock > 0 ? 'active' : 'outofstock',
    otc: false,
  };
}

const STORAGE_KEY = 'pis_drug_catalog_custom';

export default function DrugCatalogPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [drugs, setDrugs] = useState<DrugRow[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw) as DrugRow[];
    } catch { /* ignore */ }
    return DRUG_SPEC_LIST.map((d: DrugSpecItem) => toDrugRow(d));
  });

  // 混合搜索（常用药 + 医保全量）
  const { results: mixedResults, nhsaLoading, nhsaTotal, search: doMixedSearch } = useMixedDrugSearch({
    commonLimit: 50,
    nhsaLimit: 100,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(drugs));
  }, [drugs]);

  // 处理搜索变化
  const handleSearchChange = (value: string) => {
    setSearch(value);
    doMixedSearch(value);
  };
  const [deleteTarget, setDeleteTarget] = useState<DrugRow | null>(null);

  // View dialog
  const [viewOpen, setViewOpen] = useState(false);
  const [viewDrug, setViewDrug] = useState<DrugRow | null>(null);

  // Edit/Add dialog
  const [editOpen, setEditOpen] = useState(false);
  const [editingDrug, setEditingDrug] = useState<DrugRow | null>(null);
  const [isNewDrug, setIsNewDrug] = useState(false);
  const defaultForm = (): DrugRow => ({
    id: genDrugId(),
    genericName: '',
    brandName: '',
    dosageForm: '片剂',
    spec: '',
    packageSpec: '',
    manufacturer: '',
    unit: '盒',
    price: 0,
    stock: 0,
    defaultUsage: '口服',
    defaultFrequency: '每日3次(TID)',
    defaultDosage: '',
    category: '抗生素',
    status: 'active',
    otc: false,
  });
  const [formData, setFormData] = useState<DrugRow>(defaultForm());

  const filtered = useMemo(() => {
    const kw = search.trim().toLowerCase();

    // 有搜索词：使用混合搜索结果，再叠加分类/状态过滤
    if (kw) {
      return mixedResults
        .map((r) => {
          // 优先用本地库已有的（保留价格/库存/自定义数据），其次用转换后的医保数据
          const existing = drugs.find(
            (d) =>
              d.genericName === r.drug.genericName &&
              d.spec === r.drug.spec &&
              d.manufacturer === r.drug.manufacturer,
          );
          if (existing) return existing;
          return {
            ...toDrugRow(r.drug),
            otc: r.source === 'nhsa' && r.nhsaItem ? r.nhsaItem.otc === 1 : false,
          };
        })
        .filter((d) => {
          const matchCategory = categoryFilter === 'all' || d.category === categoryFilter;
          const matchStatus = statusFilter === 'all' || d.status === statusFilter;
          return matchCategory && matchStatus;
        });
    }

    // 无搜索词：用本地数据（常用药 + 自定义），叠加分类/状态过滤
    return drugs.filter((d) => {
      const matchCategory = categoryFilter === 'all' || d.category === categoryFilter;
      const matchStatus = statusFilter === 'all' || d.status === statusFilter;
      return matchCategory && matchStatus;
    });
  }, [drugs, search, categoryFilter, statusFilter, mixedResults]);

  const getStatusBadge = (status: string, otc: boolean) => {
    if (status === 'outofstock') return <Badge className="text-xs bg-red-100 text-red-700">缺货</Badge>;
    if (otc) return <Badge className="text-xs bg-green-100 text-green-700">非处方药(OTC)</Badge>;
    return <Badge className="text-xs bg-blue-100 text-blue-700">处方药</Badge>;
  };

  const handleView = (d: DrugRow) => {
    setViewDrug(d);
    setViewOpen(true);
  };

  const handleEdit = (d: DrugRow) => {
    setEditingDrug(d);
    setFormData({ ...d });
    setIsNewDrug(false);
    setEditOpen(true);
  };

  const handleAdd = () => {
    setEditingDrug(null);
    setFormData(defaultForm());
    setIsNewDrug(true);
    setEditOpen(true);
  };

  const handleSaveEdit = () => {
    if (!formData.genericName.trim()) {
      toast.error('请输入药品通用名');
      return;
    }
    if (!formData.spec.trim()) {
      toast.error('请输入规格');
      return;
    }
    if (!formData.manufacturer.trim()) {
      toast.error('请输入生产厂家');
      return;
    }

    const updated: DrugRow = {
      ...formData,
      status: formData.stock > 0 ? 'active' : 'outofstock',
    };

    if (isNewDrug) {
      setDrugs((prev) => [updated, ...prev]);
      toast.success(`已新增药品 ${updated.genericName}`);
    } else if (editingDrug) {
      setDrugs((prev) => prev.map((d) => (d.id === editingDrug.id ? updated : d)));
      toast.success(`已更新药品 ${updated.genericName}`);
    }
    setEditOpen(false);
  };

  const handleExport = () => {
    const headers = [
      '编号', '通用名', '商品名', '剂型', '规格', '包装规格',
      '生产厂家', '单位', '单价', '库存', '给药途径', '频次',
      '默认剂量', '分类', '状态',
    ];
    const rows = filtered.map((d) => [
      d.id, d.genericName, d.brandName, d.dosageForm, d.spec, d.packageSpec,
      d.manufacturer, d.unit, d.price.toFixed(2), d.stock, d.defaultUsage, d.defaultFrequency,
      d.defaultDosage, d.category, d.status === 'outofstock' ? '缺货' : '在售',
    ]);
    const csvContent = [headers, ...rows]
      .map((row) => row.map((cell) => {
        const s = String(cell);
        if (s.includes(',') || s.includes('"') || s.includes('\n')) {
          return `"${s.replace(/"/g, '""')}"`;
        }
        return s;
      }).join(','))
      .join('\n');

    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `药品目录_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success(`已导出 ${filtered.length} 条药品数据`);
  };

  const handleBatchImport = () => {
    toast.info('请选择文件上传');
  };

  const confirmDelete = () => {
    if (deleteTarget) {
      setDrugs((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      toast.success(`已删除药品 ${deleteTarget.genericName}`);
      setDeleteTarget(null);
    }
  };

  const categories = CATEGORIES;
  const activeCount = drugs.filter((d) => d.status === 'active').length;
  const otcCount = drugs.filter((d) => d.otc).length;
  const outOfStockCount = drugs.filter((d) => d.status === 'outofstock').length;

  const updateField = <K extends keyof DrugRow>(field: K, value: DrugRow[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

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
          <Button size="sm" onClick={handleAdd} className="bg-indigo-600 hover:bg-indigo-700">
            <Plus className="w-4 h-4 mr-1" /> 新增药品
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center"><Pill className="w-4 h-4 text-indigo-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{drugs.length}</div><div className="text-xs text-slate-500">药品规格总数</div></div>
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
              <div><div className="text-xl font-bold text-green-600">{otcCount}</div><div className="text-xs text-slate-500">非处方药(OTC)</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><AlertTriangle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{outOfStockCount}</div><div className="text-xs text-slate-500">缺货药品</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索药品名称/商品名/规格/厂家/医保编码"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => handleSearchChange(e.target.value)}
            />
          </div>
          <ComboboxSelect
             value={categoryFilter}
             onChange={setCategoryFilter}
             options={[
               { value: 'all', label: '全部分类' },
               ...categories.map((c) => ({ value: c, label: c })),
             ]}
             placeholder="药品分类"
             searchPlaceholder="搜索分类"
             allowCustom={false}
             className="w-36"
             size="sm"
           />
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
            <Badge variant="secondary" className="ml-2 text-xs">
              共 {search.trim() ? (nhsaTotal > 0 ? nhsaTotal : filtered.length) : filtered.length} 条
              {nhsaLoading && <span className="ml-1 text-slate-400">（加载中）</span>}
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto max-h-[60vh]">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>通用名</TableHead>
                <TableHead>商品名</TableHead>
                <TableHead>剂型</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>分类</TableHead>
                <TableHead>生产厂家</TableHead>
                <TableHead>给药途径</TableHead>
                <TableHead className="text-right">单价</TableHead>
                <TableHead className="text-right">库存</TableHead>
                <TableHead>类别</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={12} className="text-center py-12 text-slate-400 text-sm">
                    {nhsaLoading
                      ? '正在加载医保目录...'
                      : search.trim()
                        ? '无匹配药品，可尝试其他关键词'
                        : '无匹配药品'}
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((d) => (
                  <TableRow key={d.id} className="hover:bg-slate-50">
                    <TableCell className="font-mono text-xs text-slate-600">{d.id}</TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{d.genericName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{d.brandName}</TableCell>
                    <TableCell className="text-sm text-slate-600">{d.dosageForm}</TableCell>
                    <TableCell className="text-sm text-slate-600">{d.spec}</TableCell>
                    <TableCell><Badge variant="outline" className="text-xs">{d.category}</Badge></TableCell>
                    <TableCell className="text-sm text-slate-600">{d.manufacturer}</TableCell>
                    <TableCell className="text-sm text-slate-600">{d.defaultUsage}</TableCell>
                    <TableCell className="text-sm text-slate-700 text-right whitespace-nowrap tabular-nums">¥{formatCurrency(d.price)}/{d.unit}</TableCell>
                    <TableCell className={`text-sm text-right ${d.stock === 0 ? 'text-red-600 font-medium' : 'text-slate-600'}`}>{d.stock}</TableCell>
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
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 删除确认 */}
      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>确认删除药品</AlertDialogTitle>
            <AlertDialogDescription>
              确定要删除药品 <span className="font-medium text-slate-800">{deleteTarget?.genericName} ({deleteTarget?.spec})</span> 吗？此操作不可撤销。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>取消</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">确认删除</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* 查看详情 Dialog */}
      <Dialog open={viewOpen} onOpenChange={setViewOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>药品详情</DialogTitle>
          </DialogHeader>
          {viewDrug && (
            <div className="space-y-4">
              <div className="bg-indigo-50 rounded-lg p-4">
                <div className="text-lg font-bold text-slate-800">{viewDrug.genericName}</div>
                <div className="text-sm text-slate-600 mt-1">
                  {viewDrug.brandName && viewDrug.brandName !== viewDrug.genericName
                    ? `商品名：${viewDrug.brandName}` : ''}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">药品编号</span>
                  <span className="font-mono text-slate-800">{viewDrug.id}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">剂型</span>
                  <span className="text-slate-800">{viewDrug.dosageForm}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">规格</span>
                  <span className="text-slate-800">{viewDrug.spec}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">包装</span>
                  <span className="text-slate-800">{viewDrug.packageSpec}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">生产厂家</span>
                  <span className="text-slate-800">{viewDrug.manufacturer}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">分类</span>
                  <span className="text-slate-800">{viewDrug.category}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">单价</span>
                  <span className="text-amber-600 font-medium whitespace-nowrap tabular-nums">¥{formatCurrency(viewDrug.price)}/{viewDrug.unit}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">库存</span>
                  <span className={viewDrug.stock > 0 ? 'text-slate-800' : 'text-red-600'}>{viewDrug.stock}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">给药途径</span>
                  <span className="text-slate-800">{viewDrug.defaultUsage}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">用药频次</span>
                  <span className="text-slate-800">{viewDrug.defaultFrequency}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">默认剂量</span>
                  <span className="text-slate-800">{viewDrug.defaultDosage}</span>
                </div>
                <div className="flex justify-between border-b border-slate-100 pb-2">
                  <span className="text-slate-500">单位</span>
                  <span className="text-slate-800">{viewDrug.unit}</span>
                </div>
                {viewDrug.controlledSubstance && (
                  <div className="flex justify-between border-b border-slate-100 pb-2 col-span-2">
                    <span className="text-slate-500">特殊管理</span>
                    <span className="text-red-600 font-medium">{viewDrug.controlledSubstance}精神药品</span>
                  </div>
                )}
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setViewOpen(false)}>关闭</Button>
            <Button
              onClick={() => {
                setViewOpen(false);
                if (viewDrug) handleEdit(viewDrug);
              }}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Edit className="w-4 h-4 mr-1.5" /> 编辑
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 新增/编辑 Dialog */}
      <Dialog open={editOpen} onOpenChange={(o) => !o && setEditOpen(false)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{isNewDrug ? '新增药品' : '编辑药品'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>通用名 <span className="text-red-500">*</span></Label>
                <Input
                  value={formData.genericName}
                  onChange={(e) => updateField('genericName', e.target.value)}
                  placeholder="如：阿莫西林胶囊"
                />
              </div>
              <div className="space-y-1.5">
                <Label>商品名</Label>
                <Input
                  value={formData.brandName}
                  onChange={(e) => updateField('brandName', e.target.value)}
                  placeholder="如：阿莫仙"
                />
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                 <Label>剂型</Label>
                 <ComboboxSelect
                   value={formData.dosageForm}
                   onChange={(v) => updateField('dosageForm', v)}
                   options={['片剂', '缓释片', '控释片', '肠溶片', '分散片', '咀嚼片', '泡腾片',
                     '胶囊', '缓释胶囊', '肠溶胶囊', '软胶囊',
                     '注射液', '注射用粉针', '注射用微球', '长效注射液',
                     '颗粒剂', '干混悬剂', '口服溶液', '口服混悬液', '糖浆', '滴剂',
                     '气雾剂', '粉吸入剂', '雾化液', '鼻喷雾剂',
                     '软膏', '乳膏', '凝胶', '乳胶剂', '散剂', '栓剂',
                     '滴眼液', '眼膏', '滴鼻液', '含片', '洗剂', '溶液'].map((f) => (
                     { value: f, label: f }
                   ))}
                   placeholder="请选择剂型"
                   searchPlaceholder="搜索剂型"
                   allowCustom={false}
                 />
               </div>
              <div className="space-y-1.5">
                <Label>规格</Label>
                <Input
                  value={formData.spec}
                  onChange={(e) => updateField('spec', e.target.value)}
                  placeholder="如：0.25g"
                />
              </div>
              <div className="space-y-1.5">
                <Label>包装规格</Label>
                <Input
                  value={formData.packageSpec}
                  onChange={(e) => updateField('packageSpec', e.target.value)}
                  placeholder="如：24粒/盒"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>生产厂家</Label>
                <Input
                  value={formData.manufacturer}
                  onChange={(e) => updateField('manufacturer', e.target.value)}
                  placeholder="请输入生产厂家"
                />
              </div>
              <div className="space-y-1.5">
                 <Label>药品分类</Label>
                 <ComboboxSelect
                   value={formData.category}
                   onChange={(v) => updateField('category', v)}
                   options={categories.map((c) => ({ value: c, label: c }))}
                   placeholder="请选择分类"
                   searchPlaceholder="搜索分类"
                   allowCustom={false}
                 />
               </div>
            </div>
            <div className="grid grid-cols-4 gap-3">
              <div className="space-y-1.5">
                <Label>单位</Label>
                <Select value={formData.unit} onValueChange={(v) => updateField('unit', v)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['盒', '瓶', '支', '袋', '片', '粒', '包'].map((u) => (
                      <SelectItem key={u} value={u}>{u}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>单价（元）</Label>
                <Input
                  type="number"
                  value={String(formData.price)}
                  onChange={(e) => updateField('price', Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>库存数量</Label>
                <Input
                  type="number"
                  value={String(formData.stock)}
                  onChange={(e) => updateField('stock', Number(e.target.value) || 0)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>状态</Label>
                <Select value={formData.status} onValueChange={(v) => updateField('status', v)}>
                  <SelectTrigger className="h-9"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="active">在售</SelectItem>
                    <SelectItem value="outofstock">缺货</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1.5">
                 <Label>给药途径</Label>
                 <ComboboxSelect
                   value={formData.defaultUsage}
                   onChange={(v) => updateField('defaultUsage', v)}
                   options={['口服', '静脉滴注', '静脉注射', '肌内注射', '皮下注射',
                     '舌下含服', '吸入', '雾化吸入', '喷鼻', '滴鼻',
                     '滴眼', '涂眼', '外用', '直肠给药', '含服', '漱口'].map((u) => (
                     { value: u, label: u }
                   ))}
                   placeholder="请选择给药途径"
                   searchPlaceholder="搜索给药途径"
                   allowCustom={false}
                 />
               </div>
              <div className="space-y-1.5">
                 <Label>用药频次</Label>
                 <ComboboxSelect
                   value={formData.defaultFrequency}
                   onChange={(v) => updateField('defaultFrequency', v)}
                   options={['每日1次(QD)', '每日2次(BID)', '每日3次(TID)', '每日4次(QID)',
                     '每晚1次', '每周1次', '每月1次', '每2周1次', '每4周1次',
                     '必要时(PRN)', '睡前(qn)', '每12小时1次', '每4-6小时1次'].map((f) => (
                     { value: f, label: f }
                   ))}
                   placeholder="请选择用药频次"
                   searchPlaceholder="搜索频次"
                   allowCustom={false}
                 />
               </div>
              <div className="space-y-1.5">
                <Label>默认剂量</Label>
                <Input
                  value={formData.defaultDosage}
                  onChange={(e) => updateField('defaultDosage', e.target.value)}
                  placeholder="如：100mg"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditOpen(false)}>取消</Button>
            <Button onClick={handleSaveEdit} className="bg-indigo-600 hover:bg-indigo-700">
              {isNewDrug ? '确认新增' : '保存修改'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
