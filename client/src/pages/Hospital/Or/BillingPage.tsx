import { useState } from 'react';
import { useLocalStorage } from './utils/useLocalStorage';
import { Receipt, Plus, Search, Download, Trash2, Calculator, FileText } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@client/src/components/ui/select';
import { PatientSelect } from '@client/src/components/selectors/PatientSelect';
import { exportToCsv } from '@client/src/utils/csv-export';

interface BillingItem {
  id: string;
  category: string;
  name: string;
  spec: string;
  qty: number;
  unit: string;
  price: number;
  amount: number;
  time: string;
  operator: string;
}

const BILLING_ITEMS: BillingItem[] = [];

export default function BillingPage() {
  const [items, setItems] = useLocalStorage<BillingItem[]>('or_billing_items', BILLING_ITEMS);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [patient, setPatient] = useState('');

  const [formData, setFormData] = useState({
    category: '手术费',
    name: '',
    spec: '',
    qty: '1',
    unit: '次',
    price: '',
    time: new Date().toISOString().slice(0, 16),
  });

  const CATEGORIES = ['手术费', '麻醉费', '药品费', '耗材费', '检查费', '化验费', '床位费', '护理费', '其他'];
  const UNITS = ['次', '项', '个', '支', '瓶', '盒', '小时', '日', '份'];

  const filtered = items.filter((item) => {
    const matchKw = item.name.includes(search) || item.category.includes(search);
    const matchCat = categoryFilter === 'all' || item.category === categoryFilter;
    return matchKw && matchCat;
  });

  const total = items.reduce((sum, item) => sum + item.amount, 0);
  const countByCategory = CATEGORIES.reduce((acc, cat) => {
    acc[cat] = items.filter((i) => i.category === cat).reduce((s, i) => s + i.amount, 0);
    return acc;
  }, {} as Record<string, number>);

  const resetForm = () => {
    setFormData({
      category: '手术费',
      name: '',
      spec: '',
      qty: '1',
      unit: '次',
      price: '',
      time: new Date().toISOString().slice(0, 16),
    });
  };

  const handleAddItem = () => {
    if (!formData.name.trim()) { toast.error('请输入项目名称'); return; }
    if (!formData.price || Number(formData.price) < 0) { toast.error('请输入有效单价'); return; }
    const qtyNum = Number(formData.qty) || 1;
    const priceNum = Number(formData.price) || 0;
    const newItem: BillingItem = {
      id: `B${Date.now()}`,
      category: formData.category,
      name: formData.name,
      spec: formData.spec,
      qty: qtyNum,
      unit: formData.unit,
      price: priceNum,
      amount: Number((qtyNum * priceNum).toFixed(2)),
      time: formData.time,
      operator: '当前操作员',
    };
    setItems((prev) => [...prev, newItem]);
    setShowAddDialog(false);
    resetForm();
    toast.success(`已添加：${formData.name}`);
  };

  const handleDeleteItem = (item: BillingItem) => {
    setItems((prev) => prev.filter((i) => i.id !== item.id));
    toast.success(`已删除：${item.name}`);
  };

  const handleExport = () => {
    exportToCsv(
      filtered as unknown as Record<string, unknown>[],
      [
        { key: 'category', label: '类别' },
        { key: 'name', label: '项目名称' },
        { key: 'spec', label: '规格' },
        { key: 'qty', label: '数量' },
        { key: 'unit', label: '单位' },
        { key: 'price', label: '单价(元)' },
        { key: 'amount', label: '金额(元)' },
        { key: 'time', label: '时间' },
        { key: 'operator', label: '操作员' },
      ],
      `手术费用清单_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    toast.success(`已导出 ${filtered.length} 条费用记录`);
  };

  const getCategoryColor = (cat: string) => {
    const map: Record<string, string> = {
      '手术费': 'bg-blue-100 text-blue-700',
      '麻醉费': 'bg-purple-100 text-purple-700',
      '药品费': 'bg-emerald-100 text-emerald-700',
      '耗材费': 'bg-amber-100 text-amber-700',
      '检查费': 'bg-cyan-100 text-cyan-700',
      '化验费': 'bg-pink-100 text-pink-700',
      '床位费': 'bg-slate-100 text-slate-700',
      '护理费': 'bg-rose-100 text-rose-700',
      '其他': 'bg-slate-100 text-slate-600',
    };
    return map[cat] || map['其他'];
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术费用</h1>
            <p className="text-sm text-slate-500">手术费用明细 · 费用结算管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出费用清单
          </Button>
        </div>
      </div>

      {/* 患者选择 + 费用合计 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1 space-y-1">
              <Label className="text-xs text-slate-400">费用患者</Label>
              <PatientSelect
                value={patient}
                onChange={(p) => setPatient(p.name)}
                placeholder="选择或输入患者姓名"
                allowCreate
              />
            </div>
            <div className="md:col-span-2 flex items-center justify-end gap-6">
              <div className="text-right">
                <div className="text-xs text-slate-400">项目数</div>
                <div className="text-xl font-semibold text-slate-700">{items.length} 项</div>
              </div>
              <div className="text-right">
                <div className="text-xs text-slate-400">费用合计</div>
                <div className="text-2xl font-bold text-emerald-600">
                  ¥ {total.toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 分类统计 */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-2">
        {CATEGORIES.slice(0, 5).map((cat) => (
          <Card key={cat}>
            <CardContent className="p-3">
              <div className="text-xs text-slate-500">{cat}</div>
              <div className="text-lg font-semibold text-slate-800 mt-1">
                ¥ {(countByCategory[cat] || 0).toFixed(2)}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 搜索筛选 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索费用项目" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="分类" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {CATEGORIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
            </SelectContent>
          </Select>
          <Button size="sm" onClick={() => setShowAddDialog(true)}>
            <Plus className="w-4 h-4 mr-1" /> 新增费用
          </Button>
        </CardContent>
      </Card>

      {/* 费用明细列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            费用明细
            <Badge variant="secondary" className="ml-1 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-50">
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">分类</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">项目名称</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">规格</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">数量</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">单位</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">单价</th>
                <th className="px-4 py-2 text-right text-xs font-medium text-slate-500">金额</th>
                <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">时间</th>
                <th className="px-4 py-2 text-center text-xs font-medium text-slate-500">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                    暂无费用记录
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50">
                    <td className="px-4 py-2">
                      <Badge className={`text-xs ${getCategoryColor(item.category)}`}>{item.category}</Badge>
                    </td>
                    <td className="px-4 py-2 font-medium text-slate-800">{item.name}</td>
                    <td className="px-4 py-2 text-slate-600 text-xs">{item.spec || '-'}</td>
                    <td className="px-4 py-2 text-center text-slate-700">{item.qty}</td>
                    <td className="px-4 py-2 text-center text-slate-600">{item.unit}</td>
                    <td className="px-4 py-2 text-right text-slate-700">¥ {item.price.toFixed(2)}</td>
                    <td className="px-4 py-2 text-right font-medium text-slate-800">¥ {item.amount.toFixed(2)}</td>
                    <td className="px-4 py-2 text-xs text-slate-500">{item.time.replace('T', ' ')}</td>
                    <td className="px-4 py-2 text-center">
                      <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleDeleteItem(item)} aria-label="删除">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            {filtered.length > 0 && (
              <tfoot className="bg-slate-50">
                <tr>
                  <td colSpan={6} className="px-4 py-3 text-right text-sm font-medium text-slate-700">合计</td>
                  <td className="px-4 py-3 text-right text-lg font-bold text-emerald-600">¥ {total.toFixed(2)}</td>
                  <td colSpan={2}></td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </Card>

      {/* 新增费用弹窗 */}
      <Dialog open={showAddDialog} onOpenChange={(o) => { setShowAddDialog(o); if (!o) resetForm(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新增费用项目</DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">费用分类</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">项目名称</Label>
              <Input
                className="h-9 text-sm"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="请输入费用项目名称"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">规格</Label>
                <Input
                  className="h-9 text-sm"
                  value={formData.spec}
                  onChange={(e) => setFormData({ ...formData, spec: e.target.value })}
                  placeholder="如：标准型"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单位</Label>
                <Select value={formData.unit} onValueChange={(v) => setFormData({ ...formData, unit: v })}>
                  <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (<SelectItem key={u} value={u}>{u}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">数量</Label>
                <Input
                  className="h-9 text-sm"
                  type="number"
                  value={formData.qty}
                  onChange={(e) => setFormData({ ...formData, qty: e.target.value })}
                  placeholder="数量"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">单价（元）</Label>
                <Input
                  className="h-9 text-sm"
                  type="number"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  placeholder="单价"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">
                <Calculator className="w-3 h-3 inline mr-1" />
                计费时间
              </Label>
              <Input
                type="datetime-local"
                className="h-9 text-sm"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
              />
            </div>
            {formData.price && formData.qty && (
              <div className="bg-emerald-50 rounded p-2 text-center text-sm">
                小计：<span className="font-bold text-emerald-600">
                  ¥ {(Number(formData.qty) * Number(formData.price)).toFixed(2)}
                </span>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setShowAddDialog(false); resetForm(); }}>取消</Button>
            <Button onClick={handleAddItem}>添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
