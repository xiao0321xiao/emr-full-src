import { useState, useMemo, useEffect } from 'react';
import { listDrugInventory, listDrugDictEntries, createDrugDictEntry } from '@client/src/api/his';
import { Pill, Plus, Search, Package, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@client/src/components/ui/select';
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
import { DRUG_LIST, type DrugItem } from '@client/src/data/drug-database';
import { toast } from 'sonner';

interface DrugRow {
  id: string;
  code: string;
  name: string;
  spec: string;
  unit: string;
  category: string;
  manufacturer: string;
  price: number;
  stock: number;
  status: 'on' | 'off';
  dosageForm?: string;
}

function buildInitialDrugs(): DrugRow[] {
  return DRUG_LIST.map((d: DrugItem, i: number) => ({
    id: d.id,
    code: `YP${String(i + 1).padStart(6, '0')}`,
    name: d.genericName,
    spec: d.spec,
    unit: d.unit,
    category: d.defaultUsage ? '处方药' : '常用药',
    manufacturer: d.manufacturer,
    price: d.price,
    stock: -1,
    status: 'on' as const,
    dosageForm: d.defaultUsage,
  }));
}

export default function DrugDictPage() {
  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState('');
  const [drugs, setDrugs] = useState<DrugRow[]>(() => buildInitialDrugs());

  // 服务端新增的药品字典条目（与内置药品目录合并展示）
  useEffect(() => {
    let cancelled = false;
    listDrugDictEntries()
      .then((rows) => {
        if (cancelled || rows.length === 0) return;
        const mapped: DrugRow[] = rows.map((row) => ({
          id: row.id,
          code: row.code,
          name: row.name,
          spec: row.spec,
          unit: row.unit,
          category: row.category,
          manufacturer: row.manufacturer,
          price: row.price,
          stock: -1,
          status: row.status,
          dosageForm: row.dosageForm,
        }));
        setDrugs((prev) => {
          const exists = new Set(prev.map((d) => d.id));
          return [...mapped.filter((d) => !exists.has(d.id)), ...prev];
        });
      })
      .catch(() => {
        // 服务端不可用时仅展示内置目录
      });
    return () => {
      cancelled = true;
    };
  }, []);


  // 库存数取真实药品库存表，字典中未入库的药品显示“未维护”
  useEffect(() => {
    let cancelled = false;
    listDrugInventory()
      .then((items) => {
        if (cancelled || items.length === 0) return;
        const stockMap = new Map<string, number>();
        for (const item of items) {
          const key = `${item.drugName || ''}|${item.specLabel || ''}`;
          stockMap.set(key, (stockMap.get(key) || 0) + (Number(item.quantity) || 0));
        }
        setDrugs((prev) =>
          prev.map((drug) => {
            const quantity = stockMap.get(`${drug.name}|${drug.spec}`);
            return quantity === undefined ? drug : { ...drug, stock: quantity };
          }),
        );
      })
      .catch(() => {
        // 库存接口失败时保持“未维护”，不再生成随机库存
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // 新增弹窗
  const [dialogOpen, setDialogOpen] = useState(false);
  const [form, setForm] = useState({
    name: '',
    spec: '',
    dosageForm: '',
    unit: '',
    price: '',
    manufacturer: '',
  });

  const categories = useMemo(() => {
    const set = new Set<string>();
    drugs.forEach((d) => set.add(d.category));
    return Array.from(set).sort();
  }, [drugs]);

  const filtered = useMemo(() => {
    return drugs.filter((d) => {
      if (searchText) {
        const kw = searchText.toLowerCase();
        if (!d.name.toLowerCase().includes(kw) && !d.code.toLowerCase().includes(kw)) {
          return false;
        }
      }
      if (category && d.category !== category) return false;
      return true;
    });
  }, [drugs, searchText, category]);

  const handleAdd = async () => {
    if (!form.name.trim()) {
      toast.error('请输入药品名称');
      return;
    }
    const priceNum = Number(form.price);
    if (isNaN(priceNum) || priceNum < 0) {
      toast.error('请输入正确的单价');
      return;
    }
    try {
      const saved = await createDrugDictEntry({
        code: `YP${String(drugs.length + 1).padStart(6, '0')}`,
        name: form.name.trim(),
        spec: form.spec.trim() || '-',
        unit: form.unit.trim() || '盒',
        category: form.dosageForm.trim() || '其他',
        manufacturer: form.manufacturer.trim() || '-',
        price: priceNum,
        dosageForm: form.dosageForm.trim() || undefined,
      });
      const newDrug: DrugRow = {
        id: saved.id,
        code: saved.code,
        name: saved.name,
        spec: saved.spec,
        unit: saved.unit,
        category: saved.category,
        manufacturer: saved.manufacturer,
        price: saved.price,
        stock: -1,
        status: 'on',
        dosageForm: saved.dosageForm,
      };
      setDrugs((prev) => [newDrug, ...prev]);
      setDialogOpen(false);
      setForm({ name: '', spec: '', dosageForm: '', unit: '', price: '', manufacturer: '' });
      toast.success(`已添加药品：${newDrug.name}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : '药品保存失败');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">药品字典</h1>
          <p className="text-sm text-slate-500 mt-1">
            管理全院药品目录，共 {drugs.length} 种药品
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          新增药品
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="relative flex-1 min-w-[200px] max-w-sm">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <Input
                className="pl-9"
                placeholder="搜索药品名称/编码..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
            <div className="w-40">
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="药品分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部分类</SelectItem>
                  {categories.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Pill className="w-4 h-4 text-blue-600" />
            药品目录
            <Badge variant="secondary" className="ml-1">
              显示 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="overflow-x-auto max-h-[650px] overflow-y-auto">
             <Table>
               <TableHeader className="sticky top-0 bg-slate-50 z-10">
                <TableRow>
                  <TableHead>药品编码</TableHead>
                  <TableHead>药品名称</TableHead>
                  <TableHead>规格</TableHead>
                  <TableHead>剂型</TableHead>
                  <TableHead>单位</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>生产厂家</TableHead>
                  <TableHead>单价</TableHead>
                  <TableHead>库存</TableHead>
                  <TableHead>状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((drug) => (
                  <TableRow key={drug.id}>
                    <TableCell>
                      <code className="bg-slate-100 px-2 py-0.5 rounded text-xs text-blue-600">
                        {drug.code}
                      </code>
                    </TableCell>
                    <TableCell className="font-medium text-slate-700">{drug.name}</TableCell>
                    <TableCell className="text-slate-600">{drug.spec}</TableCell>
                    <TableCell className="text-slate-600">{drug.dosageForm || '-'}</TableCell>
                    <TableCell className="text-slate-600">{drug.unit}</TableCell>
                    <TableCell>
                      <Badge className="bg-blue-50 text-blue-600">{drug.category}</Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">{drug.manufacturer}</TableCell>
                    <TableCell className="text-slate-700 font-medium">
                      ¥{drug.price.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-slate-400" />
                        <span
                          className={
                            drug.stock >= 0 && drug.stock < 100
                              ? 'text-red-600 font-medium'
                              : 'text-slate-600'
                          }
                        >
                          {drug.stock < 0 ? '未维护' : drug.stock}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={
                          drug.status === 'on'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-slate-100 text-slate-500'
                        }
                      >
                        {drug.status === 'on' ? '在售' : '停售'}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* 新增药品弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-lg">新增药品</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">药品名称 *</Label>
              <Input
                placeholder="请输入药品名称"
                value={form.name}
                onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">规格</Label>
                <Input
                  placeholder="如：0.25g*24粒"
                  value={form.spec}
                  onChange={(e) => setForm((prev) => ({ ...prev, spec: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">剂型</Label>
                <Input
                  placeholder="如：胶囊剂、片剂、注射剂"
                  value={form.dosageForm}
                  onChange={(e) => setForm((prev) => ({ ...prev, dosageForm: e.target.value }))}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">单位</Label>
                <Input
                  placeholder="如：盒、瓶、支、袋"
                  value={form.unit}
                  onChange={(e) => setForm((prev) => ({ ...prev, unit: e.target.value }))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm font-medium text-slate-700">单价（元）*</Label>
                <Input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={form.price}
                  onChange={(e) => setForm((prev) => ({ ...prev, price: e.target.value }))}
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-slate-700">生产厂家</Label>
              <Input
                placeholder="请输入生产厂家"
                value={form.manufacturer}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, manufacturer: e.target.value }))
                }
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAdd} className="bg-blue-600 hover:bg-blue-700">
              确认添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
