import { useState, useMemo } from 'react';
import {
  Calculator,
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  Search,
  Filter,
  Plus,
  Download,
  X,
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
import { Textarea } from '@client/src/components/ui/textarea';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import { useHrpStorage, genId, exportToCSV } from './storage';
import type { CostItem } from './storage';
import { DEPARTMENT_NAMES } from '@client/src/data/departments-extra';

const CATEGORIES = ['人员成本', '药品成本', '耗材成本', '设备折旧', '后勤成本', '行政成本', '其他'];
const DEPARTMENTS = [...DEPARTMENT_NAMES, '全院'];

export default function HrpCostPage() {
  const [costs, setCosts] = useHrpStorage<CostItem[]>('costs', []);
  const [activeTab, setActiveTab] = useState('月度');
  const [searchKeyword, setSearchKeyword] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('全部');
  const [showDialog, setShowDialog] = useState(false);
  const [formData, setFormData] = useState<Partial<CostItem>>({
    name: '',
    amount: 0,
    budget: 0,
    dept: '全院',
    category: CATEGORIES[0],
    period: '',
  });

  const currentDate = new Date();
  const currentMonth = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
  const currentQuarter = `${currentDate.getFullYear()}-Q${Math.floor(currentDate.getMonth() / 3) + 1}`;
  const currentYear = `${currentDate.getFullYear()}`;

  // 根据当前选择的tab过滤
  const filteredCosts = useMemo(() => {
    const period = activeTab === '月度' ? currentMonth : activeTab === '季度' ? currentQuarter : currentYear;
    return costs.filter((c) => {
      if (!c.period.startsWith(period.slice(0, activeTab === '月度' ? 7 : activeTab === '季度' ? 4 : 4))) return false;
      if (searchKeyword && !c.name.includes(searchKeyword)) return false;
      if (categoryFilter !== '全部' && c.category !== categoryFilter) return false;
      return true;
    });
  }, [costs, activeTab, searchKeyword, categoryFilter, currentMonth, currentQuarter, currentYear]);

  const totalAmount = filteredCosts.reduce((s, c) => s + c.amount, 0);
  const totalBudget = filteredCosts.reduce((s, c) => s + c.budget, 0);
  const budgetVariance = totalBudget > 0 ? ((totalAmount - totalBudget) / totalBudget) * 100 : 0;
  const overBudgetCount = filteredCosts.filter((c) => c.amount > c.budget).length;

  // 按分类汇总
  const costByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of filteredCosts) {
      map[c.category] = (map[c.category] || 0) + c.amount;
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [filteredCosts]);

  const totalCategoryValue = Math.max(costByCategory.reduce((s, c) => s + c.value, 0), 1);
  const colorList = ['bg-blue-500', 'bg-emerald-500', 'bg-amber-500', 'bg-purple-500', 'bg-pink-500', 'bg-cyan-500', 'bg-orange-500'];
  const colorHexMap: Record<string, string> = {
    'bg-blue-500': '#3b82f6',
    'bg-emerald-500': '#10b981',
    'bg-amber-500': '#f59e0b',
    'bg-purple-500': '#a855f7',
    'bg-pink-500': '#ec4899',
    'bg-cyan-500': '#06b6d4',
    'bg-orange-500': '#f97316',
  };

  const formatMoney = (num: number) => {
    if (num >= 10000) return `¥${(num / 10000).toFixed(1)}万`;
    return `¥${num.toLocaleString()}`;
  };

  const formatMoneyShort = (num: number) => {
    if (num >= 10000) return `${(num / 10000).toFixed(1)}万`;
    return num.toLocaleString();
  };

  const openAddDialog = () => {
    const period = activeTab === '月度' ? currentMonth : activeTab === '季度' ? currentQuarter : currentYear;
    setFormData({
      name: '',
      amount: 0,
      budget: 0,
      dept: '全院',
      category: CATEGORIES[0],
      period,
    });
    setShowDialog(true);
  };

  const handleSave = () => {
    if (!formData.name?.trim()) {
      toast.error('请输入成本项目名称');
      return;
    }

    const newItem: CostItem = {
      id: genId('COST'),
      name: formData.name || '',
      amount: formData.amount || 0,
      budget: formData.budget || 0,
      dept: formData.dept,
      category: formData.category || CATEGORIES[0],
      period: formData.period || currentMonth,
    };

    setCosts([newItem, ...costs]);
    toast.success('成本项目已添加');
    setShowDialog(false);
  };

  const handleExport = () => {
    if (filteredCosts.length === 0) {
      toast.warning('暂无数据可导出');
      return;
    }
    const headers = ['项目名称', '分类', '归属部门', '期间', '预算', '实际发生', '差异', '差异率'];
    const rows = filteredCosts.map((c) => [
      c.name,
      c.category,
      c.dept || '-',
      c.period,
      c.budget.toFixed(2),
      c.amount.toFixed(2),
      (c.amount - c.budget).toFixed(2),
      c.budget > 0 ? (((c.amount - c.budget) / c.budget) * 100).toFixed(1) + '%' : '-',
    ]);
    exportToCSV(`成本核算_${activeTab}_${new Date().toISOString().slice(0, 10)}.csv`, headers, rows);
    toast.success('导出成功');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-orange-500 flex items-center justify-center">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">成本核算</h1>
            <p className="text-sm text-slate-500">成本分类统计 · 预算执行分析</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出
          </Button>
          <Button size="sm" onClick={openAddDialog}>
            <Plus className="w-4 h-4 mr-1" />
            新增成本
          </Button>
        </div>
      </div>

      {/* 时间切换 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList>
              <TabsTrigger value="月度">月度</TabsTrigger>
              <TabsTrigger value="季度">季度</TabsTrigger>
              <TabsTrigger value="年度">年度</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-orange-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-orange-500" />
              总成本
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{formatMoney(totalAmount)}</div>
            <div className="text-xs text-slate-400 mt-1">{activeTab}实际发生</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <PieChart className="w-4 h-4 text-blue-500" />
              总预算
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{formatMoney(totalBudget)}</div>
            <div className="text-xs text-slate-400 mt-1">{activeTab}预算</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              {budgetVariance > 0 ? (
                <TrendingUp className="w-4 h-4 text-amber-500" />
              ) : (
                <TrendingDown className="w-4 h-4 text-emerald-500" />
              )}
              预算执行率
            </div>
            <div className={`text-2xl font-bold mt-1 ${budgetVariance > 10 ? 'text-red-600' : budgetVariance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
              {totalBudget > 0 ? ((totalAmount / totalBudget) * 100).toFixed(1) : '0'}%
            </div>
            <div className="text-xs text-slate-400 mt-1">
              {budgetVariance > 0 ? '超支' : '节约'} {Math.abs(budgetVariance).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calculator className="w-4 h-4 text-red-500" />
              超预算项目
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{overBudgetCount}</div>
            <div className="text-xs text-slate-400 mt-1">项需关注</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* 成本构成 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">成本构成</CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {costByCategory.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-sm">暂无成本数据</div>
            ) : (
              <>
                <div className="flex items-center justify-center mb-4">
                  <div
                    className="relative w-32 h-32 rounded-full flex items-center justify-center"
                    style={{
                      background: `conic-gradient(${costByCategory
                        .map((item, i, arr) => {
                          const prev = arr.slice(0, i).reduce((s, x) => s + x.value, 0);
                          const start = (prev / totalCategoryValue) * 100;
                          const end = ((prev + item.value) / totalCategoryValue) * 100;
                          return `${colorHexMap[colorList[i % colorList.length]] || '#3b82f6'} ${start}% ${end}%`;
                        })
                        .join(', ')})`,
                    }}
                  >
                    <div className="absolute inset-2.5 bg-white rounded-full flex items-center justify-center">
                      <div className="text-center">
                        <p className="text-base font-bold text-slate-800">
                          {(totalCategoryValue / 10000).toFixed(1)}
                        </p>
                        <p className="text-xs text-slate-500">万元</p>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {costByCategory.map((item, idx) => (
                    <div key={item.name} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${colorList[idx % colorList.length]}`} />
                        <span className="text-slate-600">{item.name}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-500 text-xs">{formatMoneyShort(item.value)}</span>
                        <span className="text-slate-800 font-medium w-10 text-right">
                          {((item.value / totalCategoryValue) * 100).toFixed(0)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* 成本列表 */}
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
            <CardTitle className="text-base font-medium">
              成本明细
              <Badge variant="secondary" className="ml-2 text-xs">{filteredCosts.length} 项</Badge>
            </CardTitle>
            <div className="flex items-center gap-2">
              <div className="relative w-44">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                <Input
                  placeholder="搜索项目"
                  className="pl-7 text-xs h-8"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                />
              </div>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="h-8 w-24 text-xs">
                  <SelectValue placeholder="分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部分类</SelectItem>
                  {CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <div className="overflow-x-auto max-h-[400px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead>项目名称</TableHead>
                  <TableHead>分类</TableHead>
                  <TableHead>归属部门</TableHead>
                  <TableHead className="text-right">预算</TableHead>
                  <TableHead className="text-right">实际</TableHead>
                  <TableHead className="text-right">差异率</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredCosts.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-slate-400 text-sm">
                      暂无{activeTab}成本数据，点击右上角"新增成本"开始
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredCosts.map((c) => {
                    const variance = c.budget > 0 ? (((c.amount - c.budget) / c.budget) * 100) : 0;
                    return (
                      <TableRow key={c.id} className="hover:bg-slate-50">
                        <TableCell className="font-medium text-slate-800">{c.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className="text-xs">{c.category}</Badge>
                        </TableCell>
                        <TableCell className="text-sm text-slate-600">{c.dept || '-'}</TableCell>
                        <TableCell className="text-right font-mono text-sm text-slate-600">
                          ¥{c.budget.toLocaleString()}
                        </TableCell>
                        <TableCell className={`text-right font-mono text-sm font-medium ${variance > 10 ? 'text-red-600' : variance > 0 ? 'text-amber-600' : 'text-emerald-600'}`}>
                          ¥{c.amount.toLocaleString()}
                        </TableCell>
                        <TableCell className="text-right">
                          <Badge
                            variant="outline"
                            className={`text-xs ${
                              variance > 10
                                ? 'bg-red-50 text-red-700 border-0'
                                : variance > 0
                                ? 'bg-amber-50 text-amber-700 border-0'
                                : 'bg-emerald-50 text-emerald-700 border-0'
                            }`}
                          >
                            {variance > 0 ? '+' : ''}{variance.toFixed(1)}%
                          </Badge>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      {/* 新增成本弹窗 */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>新增成本项目</span>
              <button onClick={() => setShowDialog(false)} className="text-slate-400 hover:text-slate-600">
                <X size={18} />
              </button>
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <div className="space-y-1">
              <Label className="text-xs">项目名称 <span className="text-red-500">*</span></Label>
              <Input
                className="h-9 text-sm"
                value={formData.name || ''}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder="如：人员工资"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">成本分类</Label>
                <Select
                  value={formData.category || CATEGORIES[0]}
                  onValueChange={(v) => setFormData({ ...formData, category: v })}
                >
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
              <div className="space-y-1">
                <Label className="text-xs">归属部门</Label>
                <Select
                  value={formData.dept || '全院'}
                  onValueChange={(v) => setFormData({ ...formData, dept: v })}
                >
                  <SelectTrigger className="h-9 text-sm">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DEPARTMENTS.map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label className="text-xs">预算金额(元)</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formData.budget || ''}
                  onChange={(e) => setFormData({ ...formData, budget: Number(e.target.value) })}
                  placeholder="0.00"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">实际发生(元)</Label>
                <Input
                  type="number"
                  className="h-9 text-sm"
                  value={formData.amount || ''}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  placeholder="0.00"
                />
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs">期间</Label>
              <Input
                className="h-9 text-sm"
                value={formData.period || ''}
                onChange={(e) => setFormData({ ...formData, period: e.target.value })}
                placeholder={activeTab === '月度' ? '2024-01' : activeTab === '季度' ? '2024-Q1' : '2024'}
              />
            </div>
            <div className="space-y-1">
              <Label className="text-xs">备注说明</Label>
              <Textarea
                className="text-sm min-h-[60px]"
                value={formData.period || ''}
                placeholder="可选备注"
                onChange={(e) => setFormData({ ...formData, name: formData.name })}
              />
            </div>
          </div>
          <DialogFooter className="mt-4">
            <Button variant="outline" onClick={() => setShowDialog(false)}>取消</Button>
            <Button onClick={handleSave}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
