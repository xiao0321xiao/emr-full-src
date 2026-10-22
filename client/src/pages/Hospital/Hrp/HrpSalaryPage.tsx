import { useState } from 'react';
import { Wallet, Search, Download, FileText, DollarSign, TrendingUp, Calculator, Users } from 'lucide-react';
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

interface SalaryItem {
  id: string;
  name: string;
  dept: string;
  position: string;
  baseSalary: number;
  performance: number;
  bonus: number;
  deduction: number;
  total: number;
  month: string;
  status: string;
}

const MOCK_SALARY: SalaryItem[] = [];

export default function HrpSalaryPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [records] = useState(MOCK_SALARY);

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.id.includes(search);
    const matchDept = deptFilter === 'all' || r.dept === deptFilter;
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchDept && matchStatus;
  });

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      paid: { label: '已发放', className: 'bg-emerald-100 text-emerald-700' },
      pending: { label: '待审核', className: 'bg-amber-100 text-amber-700' },
      processing: { label: '发放中', className: 'bg-blue-100 text-blue-700' },
    };
    const cfg = map[status] || map.paid;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: SalaryItem) => toast.info(`查看 ${r.name} 的工资明细`);
  const handleExport = () => toast.success('工资数据已导出');
  const handlePay = () => toast.success('工资发放操作已执行');
  const handlePrint = () => toast.success('工资条已生成');

  const depts = Array.from(new Set(records.map((r) => r.dept)));
  const totalSalary = records.reduce((s, r) => s + r.total, 0);
  const avgSalary = records.length > 0 ? Math.round(totalSalary / records.length) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">薪酬管理</h1>
            <p className="text-sm text-slate-500">员工工资核算与发放</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <FileText className="w-4 h-4 mr-1" /> 工资条
          </Button>
          <Button variant="outline" size="sm" onClick={handlePay}>
            <DollarSign className="w-4 h-4 mr-1" /> 工资发放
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
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><Users className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500">薪资人数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{(totalSalary / 10000).toFixed(1)}万</div><div className="text-xs text-slate-500">工资总额</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Calculator className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">¥{avgSalary.toLocaleString()}</div><div className="text-xs text-slate-500">平均工资</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">+5.2%</div><div className="text-xs text-slate-500">同比增长</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索姓名/工资编号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="状态" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部状态</SelectItem>
              <SelectItem value="paid">已发放</SelectItem>
              <SelectItem value="pending">待审核</SelectItem>
              <SelectItem value="processing">发放中</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="2024-01">
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="月份" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-01">2024年1月</SelectItem>
              <SelectItem value="2023-12">2023年12月</SelectItem>
              <SelectItem value="2023-11">2023年11月</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            工资明细
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职位</TableHead>
                <TableHead>基本工资</TableHead>
                <TableHead>绩效工资</TableHead>
                <TableHead>奖金</TableHead>
                <TableHead>扣款</TableHead>
                <TableHead>实发工资</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.position}</TableCell>
                  <TableCell className="text-sm text-slate-600">¥{r.baseSalary.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-600">¥{r.performance.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-emerald-600">¥{r.bonus.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-red-600">¥{r.deduction.toLocaleString()}</TableCell>
                  <TableCell className="text-sm font-semibold text-slate-800">¥{r.total.toLocaleString()}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      明细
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
