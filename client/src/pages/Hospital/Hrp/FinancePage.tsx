import { useState } from 'react';
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  Minus,
  Search,
  Filter,
  Download,
  PieChart,
  CalendarClock,
} from 'lucide-react';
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

const FINANCE_RECORDS = [
  { date: '2024-01-15', voucher: '记-20240115-001', summary: '门诊收入-心内科', income: 125800, expense: 0, balance: 3256800, subject: '医疗收入', operator: '财务-张' },
  { date: '2024-01-15', voucher: '记-20240115-002', summary: '药品采购-抗生素类', income: 0, expense: 86500, balance: 3170300, subject: '药品支出', operator: '财务-张' },
  { date: '2024-01-15', voucher: '记-20240115-003', summary: '住院收入-普外科', income: 256000, expense: 0, balance: 3426300, subject: '医疗收入', operator: '财务-李' },
  { date: '2024-01-14', voucher: '记-20240114-001', summary: '设备采购-彩超仪', income: 0, expense: 580000, balance: 3170300, subject: '设备采购', operator: '财务-王' },
  { date: '2024-01-14', voucher: '记-20240114-002', summary: '检验收入', income: 89600, expense: 0, balance: 3750300, subject: '医疗收入', operator: '财务-李' },
  { date: '2024-01-14', voucher: '记-20240114-003', summary: '人员工资-12月', income: 0, expense: 1250000, balance: 2500300, subject: '人员经费', operator: '财务-张' },
  { date: '2024-01-13', voucher: '记-20240113-001', summary: '门诊收入-全科', income: 98500, expense: 0, balance: 3750300, subject: '医疗收入', operator: '财务-张' },
  { date: '2024-01-13', voucher: '记-20240113-002', summary: '耗材采购-一次性用品', income: 0, expense: 45800, balance: 3704500, subject: '卫生材料', operator: '财务-王' },
  { date: '2024-01-13', voucher: '记-20240113-003', summary: '检查收入-放射科', income: 156000, expense: 0, balance: 3860500, subject: '医疗收入', operator: '财务-李' },
  { date: '2024-01-12', voucher: '记-20240112-001', summary: '水电费-12月', income: 0, expense: 28600, balance: 3831900, subject: '公用经费', operator: '财务-王' },
  { date: '2024-01-12', voucher: '记-20240112-002', summary: '手术收入', income: 320000, expense: 0, balance: 4151900, subject: '医疗收入', operator: '财务-张' },
  { date: '2024-01-12', voucher: '记-20240112-003', summary: '办公费用', income: 0, expense: 12500, balance: 4139400, subject: '公用经费', operator: '财务-李' },
];

const EXPENSE_CATEGORIES = [
  { name: '人员经费', amount: 1250000, percent: 35, color: 'bg-blue-500' },
  { name: '药品支出', amount: 680000, percent: 19, color: 'bg-emerald-500' },
  { name: '卫生材料', amount: 450000, percent: 13, color: 'bg-amber-500' },
  { name: '设备采购', amount: 580000, percent: 16, color: 'bg-purple-500' },
  { name: '公用经费', amount: 320000, percent: 9, color: 'bg-slate-500' },
  { name: '其他支出', amount: 280000, percent: 8, color: 'bg-orange-500' },
];

export default function FinancePage() {
  const [filterType, setFilterType] = useState('全部');
  const [filterSubject, setFilterSubject] = useState('全部');
  const [dateRange, setDateRange] = useState('本月');
  const [searchKeyword, setSearchKeyword] = useState('');

  const filtered = FINANCE_RECORDS.filter((r) => {
    if (filterType === '收入' && r.income === 0) return false;
    if (filterType === '支出' && r.expense === 0) return false;
    if (filterSubject !== '全部' && r.subject !== filterSubject) return false;
    if (searchKeyword && !r.summary.includes(searchKeyword) && !r.voucher.includes(searchKeyword)) return false;
    return true;
  });

  const totalIncome = FINANCE_RECORDS.reduce((s, r) => s + r.income, 0);
  const totalExpense = FINANCE_RECORDS.reduce((s, r) => s + r.expense, 0);
  const balance = totalIncome - totalExpense;
  const yoyGrowth = 8.5;

  const formatMoney = (num: number) => {
    if (num === 0) return '-';
    return num.toLocaleString('zh-CN');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
          <Wallet className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">财务管理</h1>
          <p className="text-sm text-slate-500">收支明细 · 财务统计</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 月度统计卡 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              本月收入
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">
              ¥{(totalIncome / 10000).toFixed(2)}万
            </div>
            <div className="text-xs text-emerald-500 mt-1">
              同比 +12.3%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingDown className="w-4 h-4 text-red-500" />
              本月支出
            </div>
            <div className="text-2xl font-bold text-red-500 mt-1">
              ¥{(totalExpense / 10000).toFixed(2)}万
            </div>
            <div className="text-xs text-amber-500 mt-1">
              同比 +5.8%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Wallet className="w-4 h-4 text-blue-500" />
              本月结余
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">
              ¥{(balance / 10000).toFixed(2)}万
            </div>
            <div className="text-xs text-emerald-500 mt-1">
              结余率 {((balance / totalIncome) * 100).toFixed(1)}%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Minus className="w-4 h-4 text-amber-500" />
              同比增长
            </div>
            <div className="text-2xl font-bold text-amber-500 mt-1">
              +{yoyGrowth}%
            </div>
            <div className="text-xs text-slate-400 mt-1">
              较去年同期
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-60 text-sm"
                placeholder="搜索摘要/凭证号"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">时间：</span>
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="今天">今天</SelectItem>
                  <SelectItem value="本周">本周</SelectItem>
                  <SelectItem value="本月">本月</SelectItem>
                  <SelectItem value="本季度">本季度</SelectItem>
                  <SelectItem value="本年">本年</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">类型：</span>
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  <SelectItem value="收入">收入</SelectItem>
                  <SelectItem value="支出">支出</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500">科目：</span>
              <Select value={filterSubject} onValueChange={setFilterSubject}>
                <SelectTrigger className="h-9 w-32 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部</SelectItem>
                  <SelectItem value="医疗收入">医疗收入</SelectItem>
                  <SelectItem value="药品支出">药品支出</SelectItem>
                  <SelectItem value="设备采购">设备采购</SelectItem>
                  <SelectItem value="卫生材料">卫生材料</SelectItem>
                  <SelectItem value="人员经费">人员经费</SelectItem>
                  <SelectItem value="公用经费">公用经费</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* 收支明细 */}
        <Card className="overflow-hidden lg:col-span-3">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-blue-600" />
              收支明细
              <Badge variant="secondary" className="ml-auto text-xs">
                共 {filtered.length} 条
              </Badge>
            </CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-28">日期</TableHead>
                  <TableHead>凭证号</TableHead>
                  <TableHead>摘要</TableHead>
                  <TableHead className="text-right">收入</TableHead>
                  <TableHead className="text-right">支出</TableHead>
                  <TableHead className="text-right">余额</TableHead>
                  <TableHead className="text-center">科目</TableHead>
                  <TableHead className="text-center">操作人</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.map((record, idx) => (
                  <TableRow key={idx} className="hover:bg-slate-50">
                    <TableCell className="text-sm text-slate-500">{record.date}</TableCell>
                    <TableCell className="font-mono text-xs text-slate-500">{record.voucher}</TableCell>
                    <TableCell className="text-slate-700">{record.summary}</TableCell>
                    <TableCell className="text-right font-mono text-emerald-600 text-sm">
                      {formatMoney(record.income)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-red-500 text-sm">
                      {formatMoney(record.expense)}
                    </TableCell>
                    <TableCell className="text-right font-mono text-slate-700 text-sm">
                      {formatMoney(record.balance)}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge
                        variant="outline"
                        className={`text-xs ${
                          record.income > 0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {record.subject}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center text-sm text-slate-500">{record.operator}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
            <span>显示 1-{filtered.length} 条</span>
            <div className="flex items-center gap-1">
              <Button variant="outline" size="sm" disabled>上一页</Button>
              <Button variant="outline" size="sm" className="bg-blue-50 text-blue-600 border-blue-200">1</Button>
              <Button variant="outline" size="sm">2</Button>
              <Button variant="outline" size="sm">3</Button>
              <Button variant="outline" size="sm">下一页</Button>
            </div>
          </div>
        </Card>

        {/* 费用分类饼图 */}
        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium flex items-center gap-2">
              <PieChart className="w-4 h-4 text-blue-600" />
              费用分类
            </CardTitle>
          </CardHeader>
          <CardContent className="p-4">
            {/* 环形进度图模拟 */}
            <div className="relative w-40 h-40 mx-auto mb-4">
              <div className="absolute inset-0 rounded-full border-[16px] border-slate-100" />
              <div className="absolute inset-0 rounded-full border-[16px] border-transparent border-t-blue-500 border-r-emerald-500 border-b-amber-500 border-l-purple-500 transform rotate-45" />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-xl font-bold text-slate-800">356万</div>
                <div className="text-xs text-slate-500">总支出</div>
              </div>
            </div>
            <div className="space-y-2">
              {EXPENSE_CATEGORIES.map((cat) => (
                <div key={cat.name} className="flex items-center gap-2">
                  <div className={`w-3 h-3 rounded-full flex-shrink-0 ${cat.color}`} />
                  <span className="text-sm text-slate-600 flex-1">{cat.name}</span>
                  <span className="text-sm text-slate-700 font-mono">{cat.percent}%</span>
                </div>
              ))}
            </div>
            {/* 详细进度条 */}
            <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
              {EXPENSE_CATEGORIES.slice(0, 4).map((cat) => (
                <div key={cat.name}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500">{cat.name}</span>
                    <span className="text-slate-600">¥{(cat.amount / 10000).toFixed(0)}万</span>
                  </div>
                  <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full ${cat.color}`}
                      style={{ width: `${cat.percent * 2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
