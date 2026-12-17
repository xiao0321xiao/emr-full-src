import { useState, useMemo } from 'react';
import {
  BookOpen,
  Search,
  Filter,
  Pill,
  Stethoscope,
  Scissors,
  Download,
  Plus,
  X,
  Edit2,
  Trash2,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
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
import { useInsuranceStorage, genId, exportToCSV } from './storage';
import type { CatalogItem } from './storage';
import { showConfirm } from '@lark-apaas/client-toolkit';

const typeConfig: Record<string, { className: string }> = {
  甲类: { className: 'bg-red-100 text-red-700' },
  乙类: { className: 'bg-amber-100 text-amber-700' },
  丙类: { className: 'bg-slate-100 text-slate-600' },
};

type CategoryTab = 'drug' | 'diagnosis' | 'treatment';

const TAB_TO_LABEL: Record<CategoryTab, string> = {
  drug: '药品目录',
  diagnosis: '诊疗项目',
  treatment: '治疗项目',
};

const emptyItem = (category: CategoryTab): CatalogItem => ({
  id: '',
  code: '',
  name: '',
  spec: category === 'drug' ? '' : undefined,
  type: '甲类',
  price: 0,
  unit: '',
  category,
  manufacturer: category === 'drug' ? '' : undefined,
  diagCategory: category === 'diagnosis' ? '' : undefined,
  level: category === 'treatment' ? '' : undefined,
  limit: '无限制',
});

export default function InsuranceCatalogPage() {
  const [items, setItems] = useInsuranceStorage<CatalogItem[]>('catalog_items', []);

  const [activeTab, setActiveTab] = useState<CategoryTab>('drug');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterType, setFilterType] = useState('全部');

  const [showDialog, setShowDialog] = useState(false);
  const [editingItem, setEditingItem] = useState<CatalogItem | null>(null);
  const [formData, setFormData] = useState<CatalogItem>(emptyItem('drug'));

  const filtered = useMemo(() => items.filter((item) => {
    if (item.category !== activeTab) return false;
    if (searchKeyword && !item.name.includes(searchKeyword) && !item.code.includes(searchKeyword)) return false;
    if (filterType !== '全部' && item.type !== filterType) return false;
    return true;
  }), [items, activeTab, searchKeyword, filterType]);

  const tabCounts = useMemo(() => {
    return {
      drug: items.filter((i) => i.category === 'drug').length,
      diagnosis: items.filter((i) => i.category === 'diagnosis').length,
      treatment: items.filter((i) => i.category === 'treatment').length,
    };
  }, [items]);

  const openAddDialog = () => {
    setEditingItem(null);
    setFormData(emptyItem(activeTab));
    setShowDialog(true);
  };

  const openEditDialog = (item: CatalogItem) => {
    setEditingItem(item);
    setFormData({ ...item });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.code.trim()) {
      toast.error('请填写项目编码');
      return;
    }
    if (!formData.name.trim()) {
      toast.error('请填写项目名称');
      return;
    }
    if (!formData.unit.trim()) {
      toast.error('请填写单位');
      return;
    }

    if (editingItem) {
      setItems(items.map((i) => (i.id === editingItem.id ? { ...formData } : i)));
      toast.success('修改成功');
    } else {
      const newItem: CatalogItem = {
        ...formData,
        id: genId(activeTab === 'drug' ? 'YP' : activeTab === 'diagnosis' ? 'JC' : 'ZL'),
      };
      setItems([newItem, ...items]);
      toast.success('新增成功');
    }
    setShowDialog(false);
  };

  const handleDelete = async (item: CatalogItem) => {
    if (!await showConfirm(`确定删除「${item.name}」吗？`)) return;
    setItems(items.filter((i) => i.id !== item.id));
    toast.success('已删除');
  };

  const handleExport = () => {
    const tabItems = items.filter((i) => i.category === activeTab);
    if (tabItems.length === 0) {
      toast.warning('当前目录暂无数据');
      return;
    }

    let headers: string[] = [];
    let rows: (string | number)[][] = [];

    if (activeTab === 'drug') {
      headers = ['编码', '药品名称', '规格', '生产厂家', '类别', '单价', '单位', '报销限制'];
      rows = tabItems.map((i) => [
        i.code, i.name, i.spec || '', i.manufacturer || '', i.type, i.price.toFixed(2), i.unit, i.limit,
      ]);
    } else if (activeTab === 'diagnosis') {
      headers = ['编码', '项目名称', '分类', '类别', '价格', '单位', '报销限制'];
      rows = tabItems.map((i) => [
        i.code, i.name, i.diagCategory || '', i.type, i.price.toFixed(2), i.unit, i.limit,
      ]);
    } else {
      headers = ['编码', '诊疗项目', '级别', '类别', '价格', '单位', '报销限制'];
      rows = tabItems.map((i) => [
        i.code, i.name, i.level || '', i.type, i.price.toFixed(2), i.unit, i.limit,
      ]);
    }

    exportToCSV(`${TAB_TO_LABEL[activeTab]}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const lines = text.split('\n').filter((l) => l.trim());
      if (lines.length < 2) {
        toast.error('CSV文件内容不足');
        return;
      }

      // 跳过表头
      const dataLines = lines.slice(1);
      let count = 0;

      const newItems: CatalogItem[] = [];
      for (const line of dataLines) {
        const cols = parseCSVLine(line);
        if (cols.length < 5) continue;

        const base = {
          code: cols[0]?.trim() || '',
          name: cols[1]?.trim() || '',
          type: (cols[activeTab === 'drug' ? 4 : 3]?.trim() || '甲类') as '甲类' | '乙类' | '丙类',
          price: Number(cols[activeTab === 'drug' ? 5 : 4]?.trim()) || 0,
          unit: cols[activeTab === 'drug' ? 6 : 5]?.trim() || '次',
          limit: cols[activeTab === 'drug' ? 7 : 6]?.trim() || '无限制',
        };

        if (!base.name) continue;

        if (activeTab === 'drug') {
          newItems.push({
            id: genId('YP'),
            ...base,
            spec: cols[2]?.trim() || '',
            manufacturer: cols[3]?.trim() || '',
            category: 'drug',
          });
        } else if (activeTab === 'diagnosis') {
          newItems.push({
            id: genId('JC'),
            ...base,
            diagCategory: cols[2]?.trim() || '',
            category: 'diagnosis',
          });
        } else {
          newItems.push({
            id: genId('ZL'),
            ...base,
            level: cols[2]?.trim() || '',
            category: 'treatment',
          });
        }
        count += 1;
      }

      setItems([...newItems, ...items]);
      toast.success(`成功导入 ${count} 条记录`);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
          <BookOpen className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">医保目录</h1>
          <p className="text-sm text-slate-500">药品 · 诊疗 · 服务设施医保报销范围查询</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <label className="cursor-pointer inline-flex">
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleImport}
            />
            <span className="inline-flex items-center justify-center gap-1 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-9 px-3">
              <Upload className="w-4 h-4" />
              导入
            </span>
          </label>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="w-4 h-4 mr-1" />
            新增条目
          </Button>
        </div>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-64 text-sm"
                placeholder="搜索名称/编码"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部类别</SelectItem>
                  <SelectItem value="甲类">甲类</SelectItem>
                  <SelectItem value="乙类">乙类</SelectItem>
                  <SelectItem value="丙类">丙类</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 分类页签 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-emerald-600" />
            医保目录查询
          </CardTitle>
        </CardHeader>
        <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as CategoryTab)} className="w-full">
          <div className="px-4 pt-3">
            <TabsList>
              <TabsTrigger value="drug" className="flex items-center gap-1">
                <Pill className="w-4 h-4" /> 药品目录
                <Badge variant="secondary" className="ml-1 text-xs">{tabCounts.drug}</Badge>
              </TabsTrigger>
              <TabsTrigger value="diagnosis" className="flex items-center gap-1">
                <Stethoscope className="w-4 h-4" /> 诊疗项目
                <Badge variant="secondary" className="ml-1 text-xs">{tabCounts.diagnosis}</Badge>
              </TabsTrigger>
              <TabsTrigger value="treatment" className="flex items-center gap-1">
                <Scissors className="w-4 h-4" /> 治疗项目
                <Badge variant="secondary" className="ml-1 text-xs">{tabCounts.treatment}</Badge>
              </TabsTrigger>
            </TabsList>
          </div>

          {(['drug', 'diagnosis', 'treatment'] as const).map((cat) => (
            <TabsContent key={cat} value={cat} className="p-0 pt-2">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50">
                      <TableHead>编码</TableHead>
                      <TableHead>{cat === 'drug' ? '药品名称' : cat === 'diagnosis' ? '项目名称' : '诊疗项目'}</TableHead>
                      {cat === 'drug' && <TableHead>规格</TableHead>}
                      {cat === 'diagnosis' && <TableHead>分类</TableHead>}
                      {cat === 'treatment' && <TableHead>级别</TableHead>}
                      {cat === 'drug' && <TableHead>生产厂家</TableHead>}
                      <TableHead>类别</TableHead>
                      <TableHead className="text-right">单价</TableHead>
                      <TableHead>单位</TableHead>
                      <TableHead>报销限制</TableHead>
                      <TableHead className="text-right">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filtered.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={cat === 'drug' ? 10 : 9}
                          className="text-center py-12 text-slate-400 text-sm"
                        >
                          暂无数据，点击右上角"新增条目"添加
                        </TableCell>
                      </TableRow>
                    ) : (
                      filtered.map((item) => (
                        <TableRow key={item.id} className="hover:bg-slate-50">
                          <TableCell className="font-mono text-xs text-slate-500">{item.code}</TableCell>
                          <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                          {cat === 'drug' && <TableCell className="text-sm text-slate-600">{item.spec}</TableCell>}
                          {cat === 'diagnosis' && <TableCell className="text-sm text-slate-600">{item.diagCategory}</TableCell>}
                          {cat === 'treatment' && <TableCell className="text-sm text-slate-600">{item.level}</TableCell>}
                          {cat === 'drug' && <TableCell className="text-sm text-slate-600">{item.manufacturer}</TableCell>}
                          <TableCell>
                            <Badge className={`text-xs ${typeConfig[item.type].className}`}>
                              {item.type}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right font-mono text-sm text-slate-700">¥{item.price.toFixed(2)}</TableCell>
                          <TableCell className="text-sm text-slate-500">{item.unit}</TableCell>
                          <TableCell className="text-sm text-slate-500">{item.limit}</TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-1">
                              <button
                                onClick={() => openEditDialog(item)}
                                className="p-1 text-slate-400 hover:text-blue-600"
                                aria-label="编辑"
                              >
                                <Edit2 size={14} />
                              </button>
                              <button
                                onClick={() => handleDelete(item)}
                                className="p-1 text-slate-400 hover:text-red-600"
                                aria-label="删除"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          ))}
        </Tabs>
        <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
          <span>显示 {filtered.length} 条</span>
        </div>
      </Card>

      {/* 新增/编辑弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{editingItem ? '编辑' : '新增'}{TAB_TO_LABEL[activeTab]}</span>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">编码 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                  placeholder="项目编码"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">医保类别</Label>
                <Select value={formData.type} onValueChange={(v) => setFormData({ ...formData, type: v as any })}>
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="甲类">甲类</SelectItem>
                    <SelectItem value="乙类">乙类</SelectItem>
                    <SelectItem value="丙类">丙类</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs">名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="项目名称"
              />
            </div>

            {activeTab === 'drug' && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">规格</Label>
                  <Input
                    className="h-9 text-sm"
                    value={formData.spec || ''}
                    onChange={(e) => setFormData({ ...formData, spec: e.target.value })}
                    placeholder="如：0.25g*24粒"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">生产厂家</Label>
                  <Input
                    className="h-9 text-sm"
                    value={formData.manufacturer || ''}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                    placeholder="生产厂家"
                  />
                </div>
              </div>
            )}

            {activeTab === 'diagnosis' && (
              <div className="space-y-1">
                <Label className="text-xs">分类</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.diagCategory || ''}
                  onChange={(e) => setFormData({ ...formData, diagCategory: e.target.value })}
                  placeholder="如：临床检验、影像学"
                />
              </div>
            )}

            {activeTab === 'treatment' && (
              <div className="space-y-1">
                <Label className="text-xs">级别</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.level || ''}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value })}
                  placeholder="如：三级手术、特殊治疗"
                />
              </div>
            )}

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">单价 <span className="text-red-500">*</span></Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formData.price || ''}
                  onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位 <span className="text-red-500">*</span></Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.unit}
                  onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                  placeholder="如：盒、次"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">报销限制</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.limit}
                  onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
                  placeholder="如：无限制、自付10%"
                />
              </div>
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSave}>{editingItem ? '保存修改' : '新增'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function parseCSVLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current);
  return result;
}
