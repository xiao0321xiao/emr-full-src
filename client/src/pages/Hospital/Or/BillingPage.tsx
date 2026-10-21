import { useState } from 'react';
import {
  Receipt,
  Scissors,
  Pill,
  Package,
  FlaskConical,
  DollarSign,
  Filter,
  Search,
  CalendarDays,
  TrendingUp,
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

const BILLING_ITEMS = [
  { id: 1, name: '冠状动脉旁路移植术', category: '手术费', price: 8500, quantity: 1, amount: 8500, time: '2024-01-15 09:00', patient: '张大爷', status: '已计费' },
  { id: 2, name: '全身麻醉（静吸复合）', category: '麻醉费', price: 2800, quantity: 1, amount: 2800, time: '2024-01-15 08:30', patient: '张大爷', status: '已计费' },
  { id: 3, name: '气管插管术', category: '麻醉费', price: 300, quantity: 1, amount: 300, time: '2024-01-15 08:40', patient: '张大爷', status: '已计费' },
  { id: 4, name: '术中监护', category: '麻醉费', price: 1200, quantity: 3.25, amount: 3900, time: '2024-01-15 08:30', patient: '张大爷', status: '已计费' },
  { id: 5, name: '人工心肺机耗材套装', category: '耗材', price: 3500, quantity: 1, amount: 3500, time: '2024-01-15 09:00', patient: '张大爷', status: '已计费' },
  { id: 6, name: '心脏缝线（爱惜康）', category: '耗材', price: 680, quantity: 2, amount: 1360, time: '2024-01-15 09:30', patient: '张大爷', status: '已计费' },
  { id: 7, name: '丙泊酚注射液', category: '药品', price: 45, quantity: 4, amount: 180, time: '2024-01-15 08:40', patient: '张大爷', status: '已计费' },
  { id: 8, name: '舒芬太尼注射液', category: '药品', price: 120, quantity: 3, amount: 360, time: '2024-01-15 08:40', patient: '张大爷', status: '已计费' },
  { id: 9, name: '七氟烷', category: '药品', price: 85, quantity: 5, amount: 425, time: '2024-01-15 09:00', patient: '张大爷', status: '已计费' },
  { id: 10, name: '罗库溴铵注射液', category: '药品', price: 78, quantity: 2, amount: 156, time: '2024-01-15 08:45', patient: '张大爷', status: '已计费' },
  { id: 11, name: '血气分析', category: '检查', price: 150, quantity: 3, amount: 450, time: '2024-01-15 10:00', patient: '张大爷', status: '已计费' },
  { id: 12, name: '心电图', category: '检查', price: 30, quantity: 1, amount: 30, time: '2024-01-15 08:20', patient: '张大爷', status: '已计费' },
  { id: 13, name: '全髋关节置换术', category: '手术费', price: 12000, quantity: 1, amount: 12000, time: '2024-01-15 09:00', patient: '刘大爷', status: '已计费' },
  { id: 14, name: '椎管内麻醉', category: '麻醉费', price: 1200, quantity: 1, amount: 1200, time: '2024-01-15 08:30', patient: '刘大爷', status: '已计费' },
  { id: 15, name: '人工髋关节假体', category: '耗材', price: 28000, quantity: 1, amount: 28000, time: '2024-01-15 09:30', patient: '刘大爷', status: '已计费' },
  { id: 16, name: '阑尾切除术', category: '手术费', price: 3200, quantity: 1, amount: 3200, time: '2024-01-15 08:00', patient: '陈小明', status: '待审核' },
  { id: 17, name: '全身麻醉', category: '麻醉费', price: 1500, quantity: 1, amount: 1500, time: '2024-01-15 08:00', patient: '陈小明', status: '待审核' },
  { id: 18, name: '腹腔镜胆囊切除术', category: '手术费', price: 6800, quantity: 1, amount: 6800, time: '2024-01-15 09:30', patient: '周阿姨', status: '手术中' },
];

export default function BillingPage() {
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchText, setSearchText] = useState('');

  const filtered = BILLING_ITEMS.filter((item) => {
    if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchText && !item.name.includes(searchText) && !item.patient.includes(searchText)) return false;
    return true;
  });

  const totalAmount = filtered.reduce((sum, item) => sum + item.amount, 0);
  const surgeryTotal = filtered.filter((i) => i.category === '手术费').reduce((s, i) => s + i.amount, 0);
  const anesthesiaTotal = filtered.filter((i) => i.category === '麻醉费').reduce((s, i) => s + i.amount, 0);
  const consumableTotal = filtered.filter((i) => i.category === '耗材').reduce((s, i) => s + i.amount, 0);
  const drugTotal = filtered.filter((i) => i.category === '药品').reduce((s, i) => s + i.amount, 0);
  const examTotal = filtered.filter((i) => i.category === '检查').reduce((s, i) => s + i.amount, 0);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case '手术费': return <Scissors className="w-3.5 h-3.5" />;
      case '麻醉费': return <TrendingUp className="w-3.5 h-3.5" />;
      case '耗材': return <Package className="w-3.5 h-3.5" />;
      case '药品': return <Pill className="w-3.5 h-3.5" />;
      case '检查': return <FlaskConical className="w-3.5 h-3.5" />;
      default: return <DollarSign className="w-3.5 h-3.5" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case '手术费': return 'bg-blue-100 text-blue-600';
      case '麻醉费': return 'bg-purple-100 text-purple-600';
      case '耗材': return 'bg-amber-100 text-amber-600';
      case '药品': return 'bg-emerald-100 text-emerald-600';
      case '检查': return 'bg-cyan-100 text-cyan-600';
      default: return 'bg-slate-100 text-slate-600';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case '已计费':
        return <Badge className="text-xs bg-emerald-500">{status}</Badge>;
      case '待审核':
        return <Badge className="text-xs bg-amber-500">{status}</Badge>;
      case '手术中':
        return <Badge className="text-xs bg-blue-500">{status}</Badge>;
      default:
        return <Badge variant="outline" className="text-xs">{status}</Badge>;
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Receipt className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术费用</h1>
            <p className="text-sm text-slate-500">手术费用明细 · 费用汇总</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm">
            导出费用清单
          </Button>
        </div>
      </div>

      {/* 费用汇总卡 */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-blue-600" />
              </div>
              <span className="text-sm text-slate-500">手术费合计</span>
            </div>
            <div className="text-xl font-bold text-slate-800">¥{surgeryTotal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
                <TrendingUp className="w-4 h-4 text-purple-600" />
              </div>
              <span className="text-sm text-slate-500">麻醉费合计</span>
            </div>
            <div className="text-xl font-bold text-slate-800">¥{anesthesiaTotal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                <Package className="w-4 h-4 text-amber-600" />
              </div>
              <span className="text-sm text-slate-500">耗材合计</span>
            </div>
            <div className="text-xl font-bold text-slate-800">¥{consumableTotal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Pill className="w-4 h-4 text-emerald-600" />
              </div>
              <span className="text-sm text-slate-500">药品合计</span>
            </div>
            <div className="text-xl font-bold text-slate-800">¥{drugTotal.toLocaleString()}</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-blue-300 bg-blue-50/50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
                <DollarSign className="w-4 h-4 text-white" />
              </div>
              <span className="text-sm text-blue-600">总金额</span>
            </div>
            <div className="text-xl font-bold text-blue-700">¥{totalAmount.toLocaleString()}</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4 flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">手术日期：</span>
            <Input className="h-8 w-36 text-sm" defaultValue="2024-01-15" />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-600">类别：</span>
            <Select value={categoryFilter} onValueChange={setCategoryFilter}>
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部类别</SelectItem>
                <SelectItem value="手术费">手术费</SelectItem>
                <SelectItem value="麻醉费">麻醉费</SelectItem>
                <SelectItem value="耗材">耗材</SelectItem>
                <SelectItem value="药品">药品</SelectItem>
                <SelectItem value="检查">检查</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-600">状态：</span>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="h-8 w-28 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                <SelectItem value="已计费">已计费</SelectItem>
                <SelectItem value="待审核">待审核</SelectItem>
                <SelectItem value="手术中">手术中</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                className="h-8 w-56 text-sm pl-8"
                placeholder="搜索项目或患者..."
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 费用明细列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Receipt className="w-4 h-4 text-blue-600" />
            手术费用明细
            <Badge variant="secondary" className="ml-auto text-xs">
              共 {filtered.length} 条
            </Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>项目名称</TableHead>
                <TableHead>类别</TableHead>
                <TableHead className="text-right">单价</TableHead>
                <TableHead className="text-center">数量</TableHead>
                <TableHead className="text-right">金额</TableHead>
                <TableHead>患者</TableHead>
                <TableHead>计费时间</TableHead>
                <TableHead>状态</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((item) => (
                <TableRow key={item.id} className="hover:bg-slate-50">
                  <TableCell className="font-medium text-slate-800">{item.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`text-xs ${getCategoryColor(item.category)}`}>
                      <span className="mr-1">{getCategoryIcon(item.category)}</span>
                      {item.category}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right text-slate-600">¥{item.price.toLocaleString()}</TableCell>
                  <TableCell className="text-center text-slate-600">{item.quantity}</TableCell>
                  <TableCell className="text-right font-medium text-slate-800">¥{item.amount.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-600">{item.patient}</TableCell>
                  <TableCell className="text-sm text-slate-500">{item.time}</TableCell>
                  <TableCell>{getStatusBadge(item.status)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
