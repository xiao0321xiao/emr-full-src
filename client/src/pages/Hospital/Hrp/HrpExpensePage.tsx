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

const MOCK_EXPENSES = [
  { id: 'E001', category: '药品采购', dept: '药剂科', amount: 195000, date: '2024-01-22', note: '本月药品集中采购', type: 'drug', ratio: '28.2%' },
  { id: 'E002', category: '人员薪酬', dept: '人事科', amount: 165000, date: '2024-01-22', note: '本月员工工资', type: 'personnel', ratio: '23.8%' },
  { id: 'E003', category: '医用耗材', dept: '设备科', amount: 98000, date: '2024-01-22', note: '手术耗材补充', type: 'material', ratio: '14.1%' },
  { id: 'E004', category: '设备维修', dept: '设备科', amount: 45000, date: '2024-01-22', note: 'CT设备定期维护', type: 'maintain', ratio: '6.5%' },
  { id: 'E005', category: '水电能耗', dept: '后勤保障', amount: 52000, date: '2024-01-22', note: '本月水电煤气', type: 'utility', ratio: '7.5%' },
  { id: 'E006', category: '办公费用', dept: '行政办公室', amount: 28000, date: '2024-01-22', note: '办公用品采购', type: 'office', ratio: '4.0%' },
  { id: 'E007', category: '消毒供应', dept: '消毒供应中心', amount: 35000, date: '2024-01-22', note: '消毒耗材及敷料', type: 'material', ratio: '5.1%' },
  { id: 'E008', category: '药品采购', dept: '药剂科', amount: 78000, date: '2024-01-21', note: '急救药品补充采购', type: 'drug', ratio: '11.3%' },
  { id: 'E009', category: '培训费用', dept: '医教科', amount: 18000, date: '2024-01-20', note: '医护人员继续教育', type: 'other', ratio: '2.6%' },
  { id: 'E010', category: '保洁服务', dept: '后勤保障', amount: 42000, date: '2024-01-22', note: '本月外包保洁服务', type: 'utility', ratio: '6.1%' },
];

export default function HrpExpensePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [records] = useState(MOCK_EXPENSES);

  const filtered = records.filter((r) => {
    const matchKw = r.category.includes(search) || r.dept.includes(search) || r.note.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchKw && matchCategory;
  });

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const totalExpense = records.reduce((s, r) => s + r.amount, 0);
  const drugExpense = records.filter((r) => r.type === 'drug').reduce((s, r) => s + r.amount, 0);
  const materialExpense = records.filter((r) => r.type === 'material').reduce((s, r) => s + r.amount, 0);
  const personnelExpense = records.filter((r) => r.type === 'personnel').reduce((s, r) => s + r.amount, 0);

  const handleView = (r: typeof MOCK_EXPENSES[0]) => toast.info(`查看 ${r.category}-${r.dept} 支出明细`);
  const handleExport = () => toast.success('支出数据已导出');
  const handleReport = () => toast.success('支出报表已生成');
  const handleApprove = () => toast.success('支出审批完成');

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '药品采购': 'bg-amber-100 text-amber-700',
      '人员薪酬': 'bg-blue-100 text-blue-700',
      '医用耗材': 'bg-red-100 text-red-700',
      '设备维修': 'bg-orange-100 text-orange-700',
      '水电能耗': 'bg-cyan-100 text-cyan-700',
      '办公费用': 'bg-slate-100 text-slate-700',
      '消毒供应': 'bg-purple-100 text-purple-700',
      '培训费用': 'bg-pink-100 text-pink-700',
      '保洁服务': 'bg-emerald-100 text-emerald-700',
    };
    return <Badge className={`text-xs ${map[category] || 'bg-slate-100'}`}>{category}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center">
            <TrendingDown className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">支出管理</h1>
            <p className="text-sm text-slate-500">医院支出统计与分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 支出报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleApprove}>
            支出审批
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-rose-500" />
              总支出
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">
              ¥{(totalExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-rose-500 mt-1 flex items-center gap-1">
              <ArrowDownRight className="w-3 h-3 rotate-180" /> 同比 +5.2%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              药品支出
            </div>
            <div className="text-xl font-bold text-amber-600 mt-1">
              ¥{(drugExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((drugExpense / totalExpense) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              人员支出
            </div>
            <div className="text-xl font-bold text-blue-600 mt-1">
              ¥{(personnelExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((personnelExpense / totalExpense) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-red-500" />
              耗材支出
            </div>
            <div className="text-xl font-bold text-red-600 mt-1">
              ¥{(materialExpense / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((materialExpense / totalExpense) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索类别/部门/备注"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">今日</SelectItem>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
              <SelectItem value="year">本年</SelectItem>
            </SelectContent>
          </Select>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="类别" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类别</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 支出明细列表 */}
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
                <TableHead>支出类别</TableHead>
                <TableHead>支出部门</TableHead>
                <TableHead className="text-right">支出金额</TableHead>
                <TableHead className="text-center">占比</TableHead>
                <TableHead>支出日期</TableHead>
                <TableHead>备注</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell>{getCategoryBadge(r.category)}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.dept}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-rose-600">
                    ¥{r.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{r.ratio}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-600 max-w-[200px] truncate">{r.note}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
                      详情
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
