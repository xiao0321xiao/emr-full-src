import { useState } from 'react';
import { TrendingDown, Search, Download, FileText, DollarSign, Calendar, BarChart3, ArrowDownRight } from 'lucide-react';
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

const MOCK_EXPENSE = [
  { id: 'EXP001', category: '人员经费', dept: '全院', amount: 1856000, ratio: '42.5%', date: '2024-01-15', type: 'labor', trend: 'up' },
  { id: 'EXP002', category: '药品支出', dept: '药剂科', amount: 896500, ratio: '20.6%', date: '2024-01-15', type: 'drug', trend: 'down' },
  { id: 'EXP003', category: '卫生材料', dept: '耗材科', amount: 568200, ratio: '13.0%', date: '2024-01-15', type: 'material', trend: 'up' },
  { id: 'EXP004', category: '设备折旧', dept: '设备科', amount: 325000, ratio: '7.4%', date: '2024-01-15', type: 'equipment', trend: 'stable' },
  { id: 'EXP005', category: '后勤保障', dept: '后勤科', amount: 256800, ratio: '5.9%', date: '2024-01-15', type: 'logistics', trend: 'up' },
  { id: 'EXP006', category: '办公费用', dept: '院办', amount: 89600, ratio: '2.1%', date: '2024-01-15', type: 'office', trend: 'down' },
  { id: 'EXP007', category: '水电能耗', dept: '后勤科', amount: 198500, ratio: '4.5%', date: '2024-01-15', type: 'utility', trend: 'up' },
  { id: 'EXP008', category: '维修维护', dept: '设备科', amount: 125600, ratio: '2.9%', date: '2024-01-15', type: 'maintenance', trend: 'down' },
  { id: 'EXP009', category: '培训教育', dept: '科教科', amount: 68900, ratio: '1.6%', date: '2024-01-15', type: 'training', trend: 'up' },
  { id: 'EXP010', category: '其他支出', dept: '财务科', amount: 45200, ratio: '1.0%', date: '2024-01-15', type: 'other', trend: 'stable' },
];

export default function HrpExpensePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [records] = useState(MOCK_EXPENSE);

  const filtered = records.filter((r) => {
    const matchKw = r.category.includes(search) || r.dept.includes(search) || r.id.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchKw && matchCategory;
  });

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const totalExpense = records.reduce((s, r) => s + r.amount, 0);
  const laborExpense = records.filter((r) => r.type === 'labor').reduce((s, r) => s + r.amount, 0);
  const drugExpense = records.filter((r) => r.type === 'drug').reduce((s, r) => s + r.amount, 0);
  const materialExpense = records.filter((r) => r.type === 'material').reduce((s, r) => s + r.amount, 0);

  const handleView = (r: typeof MOCK_EXPENSE[0]) => toast.info(`查看 ${r.category} 支出明细`);
  const handleExport = () => toast.success('支出数据已导出');
  const handleReport = () => toast.success('支出报表已生成');
  const handleBudget = () => toast.success('预算管理已打开');

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '人员经费': 'bg-blue-100 text-blue-700',
      '药品支出': 'bg-amber-100 text-amber-700',
      '卫生材料': 'bg-purple-100 text-purple-700',
      '设备折旧': 'bg-slate-100 text-slate-700',
      '后勤保障': 'bg-green-100 text-green-700',
      '办公费用': 'bg-orange-100 text-orange-700',
      '水电能耗': 'bg-cyan-100 text-cyan-700',
      '维修维护': 'bg-yellow-100 text-yellow-700',
      '培训教育': 'bg-pink-100 text-pink-700',
      '其他支出': 'bg-slate-100 text-slate-700',
    };
    return <Badge className={`text-xs ${map[category] || 'bg-slate-100'}`}>{category}</Badge>;
  };

  const getTrendBadge = (trend: string) => {
    if (trend === 'up') return <Badge className="text-xs bg-red-50 text-red-600">↑ 上升</Badge>;
    if (trend === 'down') return <Badge className="text-xs bg-emerald-50 text-emerald-600">↓ 下降</Badge>;
    return <Badge className="text-xs bg-slate-50 text-slate-600">— 持平</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">支出管理</h1>
            <p className="text-sm text-slate-500">医院支出统计与控制</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleBudget}>
            <BarChart3 className="w-4 h-4 mr-1" /> 预算管理
          </Button>
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 支出报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-rose-600" /></div>
              <div><div className="text-xl font-bold text-rose-600">{(totalExpense / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">总支出</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><ArrowDownRight className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{(laborExpense / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">人员经费</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{(drugExpense / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">药品支出</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{(materialExpense / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">卫生材料</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索分类/部门" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="支出类别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" /> 时间范围
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            支出明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>支出类别</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>支出金额(元)</TableHead>
                <TableHead>占比</TableHead>
                <TableHead>同比</TableHead>
                <TableHead>统计日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell>{getCategoryBadge(r.category)}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.dept}</TableCell>
                  <TableCell className="text-sm font-semibold text-rose-600">¥{r.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.ratio}</TableCell>
                  <TableCell>{getTrendBadge(r.trend)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      查看明细
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
