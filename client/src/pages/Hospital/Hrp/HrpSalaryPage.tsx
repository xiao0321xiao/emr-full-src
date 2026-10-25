import { useState } from 'react';
import { Wallet, Search, Download, FileText, DollarSign, TrendingUp, Calculator, Users, Printer } from 'lucide-react';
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
  empNo: string;
  name: string;
  dept: string;
  position: string;
  baseSalary: number;
  performance: number;
  bonus: number;
  allowance: number;
  deduction: number;
  total: number;
  month: string;
  status: string;
}

const MOCK_SALARY: SalaryItem[] = [
  { id: 'S001', empNo: 'E10001', name: '张明远主任', dept: '心血管内科', position: '主任医师', baseSalary: 15000, performance: 8000, bonus: 3000, allowance: 1200, deduction: 2500, total: 24700, month: '2024-01', status: 'paid' },
  { id: 'S002', empNo: 'E10002', name: '周海涛', dept: '外科', position: '主治医师', baseSalary: 10000, performance: 5000, bonus: 2000, allowance: 800, deduction: 1800, total: 16000, month: '2024-01', status: 'paid' },
  { id: 'S003', empNo: 'E10003', name: '黄晓峰', dept: '儿科', position: '副主任医师', baseSalary: 12000, performance: 6000, bonus: 2500, allowance: 1000, deduction: 2100, total: 19400, month: '2024-01', status: 'paid' },
  { id: 'S004', empNo: 'E10004', name: '赵护士', dept: '内科护理', position: '主管护师', baseSalary: 7000, performance: 3500, bonus: 1500, allowance: 600, deduction: 1200, total: 11400, month: '2024-01', status: 'paid' },
  { id: 'S005', empNo: 'E10005', name: '孙护士', dept: 'ICU护理', position: '护师', baseSalary: 6500, performance: 4000, bonus: 1800, allowance: 800, deduction: 1100, total: 12000, month: '2024-01', status: 'paid' },
  { id: 'S006', empNo: 'E10006', name: '周药师', dept: '药剂科', position: '主管药师', baseSalary: 8500, performance: 3500, bonus: 1500, allowance: 700, deduction: 1400, total: 12800, month: '2024-01', status: 'paid' },
  { id: 'S007', empNo: 'E10007', name: '吴技师', dept: '检验科', position: '主管技师', baseSalary: 8000, performance: 3000, bonus: 1500, allowance: 600, deduction: 1300, total: 11800, month: '2024-01', status: 'paid' },
  { id: 'S008', empNo: 'E10008', name: '郑雅婷', dept: '妇产科', position: '主治医师', baseSalary: 10500, performance: 5500, bonus: 2000, allowance: 900, deduction: 1900, total: 17000, month: '2024-01', status: 'processing' },
  { id: 'S009', empNo: 'E10009', name: '赵晓燕', dept: '急诊科', position: '副主任医师', baseSalary: 13000, performance: 7000, bonus: 2500, allowance: 1000, deduction: 2300, total: 21200, month: '2024-01', status: 'processing' },
  { id: 'S010', empNo: 'E10010', name: '钱护士', dept: '手术室', position: '护士', baseSalary: 6000, performance: 3500, bonus: 1500, allowance: 700, deduction: 1000, total: 10700, month: '2024-01', status: 'pending' },
];

export default function HrpSalaryPage() {
  const [search, setSearch] = useState('');
  const [deptFilter, setDeptFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [month, setMonth] = useState('2024-01');
  const [records] = useState(MOCK_SALARY);

  const filtered = records.filter((r) => {
    const matchKw = r.name.includes(search) || r.empNo.includes(search);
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
  const handlePrint = () => toast.success('工资条已生成，可打印');

  const depts = Array.from(new Set(records.map((r) => r.dept)));
  const totalSalary = records.reduce((s, r) => s + r.total, 0);
  const avgSalary = records.length > 0 ? Math.round(totalSalary / records.length) : 0;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">薪酬管理</h1>
            <p className="text-sm text-slate-500">员工工资管理</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint}>
            <Printer className="w-4 h-4 mr-1" /> 工资条
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handlePay}>
            <DollarSign className="w-4 h-4 mr-1" /> 批量发放
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-blue-500" />
              员工人数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{records.length}</div>
            <div className="text-xs text-slate-400 mt-1">人</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calculator className="w-4 h-4 text-emerald-500" />
              工资总额
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ¥{(totalSalary / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">本月</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              平均工资
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              ¥{avgSalary.toLocaleString()}
            </div>
            <div className="text-xs text-slate-400 mt-1">人均</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-purple-500" />
              已发放
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              {records.filter((r) => r.status === 'paid').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">人</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索姓名/工号"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div>
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="h-9 text-sm w-36"
            />
          </div>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="部门" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部部门</SelectItem>
              {depts.map((d) => (
                <SelectItem key={d} value={d}>{d}</SelectItem>
              ))}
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
        </CardContent>
      </Card>

      {/* 工资列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            工资列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>工号</TableHead>
                <TableHead>姓名</TableHead>
                <TableHead>部门</TableHead>
                <TableHead>职位</TableHead>
                <TableHead className="text-right">基本工资</TableHead>
                <TableHead className="text-right">绩效</TableHead>
                <TableHead className="text-right">奖金</TableHead>
                <TableHead className="text-right">补贴</TableHead>
                <TableHead className="text-right">扣款</TableHead>
                <TableHead className="text-right">实发工资</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.empNo}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.dept}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.position}</TableCell>
                  <TableCell className="text-right text-sm text-slate-700">¥{r.baseSalary.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm text-slate-700">¥{r.performance.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm text-slate-700">¥{r.bonus.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm text-slate-700">¥{r.allowance.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm text-red-600">-¥{r.deduction.toLocaleString()}</TableCell>
                  <TableCell className="text-right text-sm font-bold text-emerald-600">
                    ¥{r.total.toLocaleString()}
                  </TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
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
