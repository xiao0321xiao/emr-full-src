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
  { id: 'REV001', category: '门诊收入', dept: '内科', amount: 456800, count: 12580, date: '2024-01-15', type: 'medical', ratio: '22.5%' },
  { id: 'REV002', category: '门诊收入', dept: '外科', amount: 382500, count: 8960, date: '2024-01-15', type: 'medical', ratio: '18.9%' },
  { id: 'REV003', category: '住院收入', dept: '内科病区', amount: 685200, count: 156, date: '2024-01-15', type: 'medical', ratio: '33.8%' },
  { id: 'REV004', category: '住院收入', dept: '外科病区', amount: 528000, count: 128, date: '2024-01-15', type: 'medical', ratio: '26.0%' },
  { id: 'REV005', category: '检查检验', dept: '影像科', amount: 256800, count: 3250, date: '2024-01-15', type: 'exam', ratio: '12.7%' },
  { id: 'REV006', category: '检查检验', dept: '检验科', amount: 198500, count: 5680, date: '2024-01-15', type: 'exam', ratio: '9.8%' },
  { id: 'REV007', category: '药品收入', dept: '门诊药房', amount: 156200, count: 0, date: '2024-01-15', type: 'drug', ratio: '7.7%' },
  { id: 'REV008', category: '药品收入', dept: '住院药房', amount: 285600, count: 0, date: '2024-01-15', type: 'drug', ratio: '14.1%' },
  { id: 'REV009', category: '手术收入', dept: '手术室', amount: 356800, count: 245, date: '2024-01-15', type: 'surgery', ratio: '17.6%' },
  { id: 'REV010', category: '其他收入', dept: '体检中心', amount: 89600, count: 356, date: '2024-01-15', type: 'other', ratio: '4.4%' },
];

export default function HrpRevenuePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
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
      <div className="flex items-center justify-between">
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{(totalRevenue / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">总收入</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><ArrowUpRight className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">{(medicalRevenue / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">医疗收入</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{(drugRevenue / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">药品收入</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><BarChart3 className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">{(examRevenue / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">检查检验</div></div>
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
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="收入类别" /></SelectTrigger>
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
            收入明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>收入类别</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>收入金额(元)</TableHead>
                <TableHead>业务量</TableHead>
                <TableHead>占比</TableHead>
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
                  <TableCell className="text-sm font-semibold text-emerald-600">¥{r.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.count > 0 ? r.count.toLocaleString() : '—'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.ratio}</TableCell>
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
