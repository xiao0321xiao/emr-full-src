import { useState } from 'react';
import { TrendingUp, Search, Download, FileText, DollarSign, Calendar, BarChart3, ArrowUpRight } from 'lucide-react';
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

const MOCK_REVENUE = [
  { id: 'R001', category: '门诊收入', dept: '心血管内科', amount: 256000, count: 1280, date: '2024-01-22', type: 'medical', ratio: '18.5%' },
  { id: 'R002', category: '住院收入', dept: '外科', amount: 485000, count: 156, date: '2024-01-22', type: 'medical', ratio: '35.0%' },
  { id: 'R003', category: '检查检验', dept: '检验科', amount: 128000, count: 980, date: '2024-01-22', type: 'exam', ratio: '9.2%' },
  { id: 'R004', category: '药品收入', dept: '药剂科', amount: 195000, count: 2350, date: '2024-01-22', type: 'drug', ratio: '14.1%' },
  { id: 'R005', category: '手术收入', dept: '手术室', amount: 180000, count: 65, date: '2024-01-22', type: 'medical', ratio: '13.0%' },
  { id: 'R006', category: '门诊收入', dept: '儿科', amount: 98000, count: 520, date: '2024-01-22', type: 'medical', ratio: '7.1%' },
  { id: 'R007', category: '住院收入', dept: 'ICU', amount: 156000, count: 8, date: '2024-01-22', type: 'medical', ratio: '11.3%' },
  { id: 'R008', category: '检查检验', dept: '影像科', amount: 142000, count: 450, date: '2024-01-22', type: 'exam', ratio: '10.2%' },
  { id: 'R009', category: '其他收入', dept: '行政后勤', amount: 35000, count: 120, date: '2024-01-22', type: 'other', ratio: '2.5%' },
  { id: 'R010', category: '门诊收入', dept: '精神科', amount: 89000, count: 380, date: '2024-01-22', type: 'medical', ratio: '6.4%' },
];

export default function HrpRevenuePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [dateRange, setDateRange] = useState('month');
  const [records] = useState(MOCK_REVENUE);

  const filtered = records.filter((r) => {
    const matchKw = r.category.includes(search) || r.dept.includes(search) || r.id.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchKw && matchCategory;
  });

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const totalRevenue = records.reduce((s, r) => s + r.amount, 0);
  const medicalRevenue = records.filter((r) => r.type === 'medical').reduce((s, r) => s + r.amount, 0);
  const drugRevenue = records.filter((r) => r.type === 'drug').reduce((s, r) => s + r.amount, 0);
  const examRevenue = records.filter((r) => r.type === 'exam').reduce((s, r) => s + r.amount, 0);

  const handleView = (r: typeof MOCK_REVENUE[0]) => toast.info(`查看 ${r.category}-${r.dept} 收入明细`);
  const handleExport = () => toast.success('收入数据已导出');
  const handleReport = () => toast.success('收入报表已生成');

  const getCategoryBadge = (category: string) => {
    const map: Record<string, string> = {
      '门诊收入': 'bg-blue-100 text-blue-700',
      '住院收入': 'bg-green-100 text-green-700',
      '检查检验': 'bg-purple-100 text-purple-700',
      '药品收入': 'bg-amber-100 text-amber-700',
      '手术收入': 'bg-red-100 text-red-700',
      '其他收入': 'bg-slate-100 text-slate-700',
    };
    return <Badge className={`text-xs ${map[category] || 'bg-slate-100'}`}>{category}</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">收入管理</h1>
            <p className="text-sm text-slate-500">医院收入统计与分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 收入报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-emerald-500" />
              总收入
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ¥{(totalRevenue / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> 同比 +12.5%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-blue-500" />
              医疗收入
            </div>
            <div className="text-xl font-bold text-blue-600 mt-1">
              ¥{(medicalRevenue / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((medicalRevenue / totalRevenue) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-amber-500" />
              药品收入
            </div>
            <div className="text-xl font-bold text-amber-600 mt-1">
              ¥{(drugRevenue / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((drugRevenue / totalRevenue) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <BarChart3 className="w-4 h-4 text-purple-500" />
              检查检验
            </div>
            <div className="text-xl font-bold text-purple-600 mt-1">
              ¥{(examRevenue / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">
              占比 {((examRevenue / totalRevenue) * 100).toFixed(1)}%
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
              placeholder="搜索类别/部门"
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

      {/* 收入明细列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            收入明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>收入类别</TableHead>
                <TableHead>来源科室</TableHead>
                <TableHead className="text-center">业务量</TableHead>
                <TableHead className="text-right">收入金额</TableHead>
                <TableHead className="text-center">占比</TableHead>
                <TableHead>日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell>{getCategoryBadge(r.category)}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.dept}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{r.count.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-emerald-600">
                    ¥{r.amount.toLocaleString()}
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-600">{r.ratio}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.date}</TableCell>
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
