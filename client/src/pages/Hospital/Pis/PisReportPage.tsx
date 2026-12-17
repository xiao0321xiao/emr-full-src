import { useEffect, useState } from 'react';
import { listDrugInventory } from '@client/src/api/his';
import type { HisDrugInventory } from '@shared/api.interface';
import { BarChart3, Search, Download, FileText, TrendingUp, Pill, Calendar, DollarSign } from 'lucide-react';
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

interface DrugStat {
  id: string;
  name: string;
  spec: string;
  category: string;
  inQty: number;
  outQty: number;
  stockQty: number;
  amount: number;
}

const MONTHLY_TREND: { month: string; prescriptions: number; amount: number }[] = [];

export default function PisReportPage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [period, setPeriod] = useState('month');
  const [stats, setStats] = useState<DrugStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    listDrugInventory()
      .then((list: HisDrugInventory[] | undefined) => {
        if (!active) return;
        setStats((list ?? []).map((d) => ({
          id: d.id,
          name: d.drugName,
          spec: d.specLabel ?? '—',
          category: d.category ?? '未分类',
          inQty: d.quantity,
          outQty: d.lowStockThreshold,
          stockQty: d.unitPrice,
          amount: d.quantity * d.unitPrice,
        })));
      })
      .catch(() => {
        if (active) setStats([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => { active = false; };
  }, []);

  const filtered = stats.filter((s) => {
    const matchKw = s.name.includes(search) || s.spec.includes(search);
    const matchCategory = categoryFilter === 'all' || s.category === categoryFilter;
    return matchKw && matchCategory;
  });

  const categories = Array.from(new Set(stats.map((s) => s.category)));

  const totalOutAmount = stats.reduce((s, r) => s + r.amount, 0);
  const totalOutQty = stats.reduce((s, r) => s + r.inQty, 0);
  const drugTypes = stats.length;
  const avgPrice = totalOutQty > 0 ? totalOutAmount / totalOutQty : 0;

  const handleExport = () => {
    if (filtered.length === 0) {
      toast.info('暂无可导出的药品数据');
      return;
    }
    const lines = ['药品编码,药品名称,规格,分类,库存数量,预警线,单价,库存金额'];
    filtered.forEach((s) => lines.push([s.id, s.name, s.spec, s.category, s.inQty, s.outQty, s.stockQty.toFixed(2), s.amount.toFixed(2)].join(',')));
    const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `药品统计报表_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success('统计报表已导出');
  };
  const handleGenerate = () => {
    if (stats.length === 0) {
      toast.info('暂无库存数据，无法生成报表');
      return;
    }
    const text = [
      '奶龙国奶蛙市第一人民医院 药品统计报表',
      `药品品规 ${drugTypes} 个，库存总量 ${totalOutQty}，库存金额 ¥${totalOutAmount.toFixed(2)}，平均单价 ¥${avgPrice.toFixed(2)}。`,
      '',
      ...filtered.map((s) => `${s.name}｜${s.spec}｜${s.category}｜库存 ${s.inQty}｜预警线 ${s.outQty}｜金额 ¥${s.amount.toFixed(2)}`),
    ].join('\n');
    const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `药品统计报表_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success('统计报表已生成');
  };

  // 计算图表最大值用于条形图
  const maxPrescriptions = Math.max(...MONTHLY_TREND.map((m) => m.prescriptions));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">药品统计报表</h1>
            <p className="text-sm text-slate-500">药房收发统计与分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleGenerate}>
            <FileText className="w-4 h-4 mr-1" /> 生成报表
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Pill className="w-4 h-4 text-blue-500" />
              药品品规
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{drugTypes}</div>
            <div className="text-xs text-slate-400 mt-1">个品种</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-emerald-500" />
              库存总量
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{totalOutQty}</div>
            <div className="text-xs text-slate-400 mt-1">盒/支/瓶</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <DollarSign className="w-4 h-4 text-amber-500" />
              库存金额
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              ¥{(totalOutAmount / 10000).toFixed(1)}万
            </div>
            <div className="text-xs text-slate-400 mt-1">按当前单价</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-purple-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Calendar className="w-4 h-4 text-purple-500" />
              平均单价
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">
              ¥{avgPrice.toFixed(2)}
            </div>
            <div className="text-xs text-slate-400 mt-1">每单位</div>
          </CardContent>
        </Card>
      </div>

      {/* 发药趋势图 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-indigo-500" />
            处方量趋势
          </CardTitle>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-28 h-8 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="month">按月</SelectItem>
              <SelectItem value="quarter">按季度</SelectItem>
              <SelectItem value="year">按年</SelectItem>
            </SelectContent>
          </Select>
        </CardHeader>
        <CardContent className="pt-4">
          <div className="space-y-3">
            {MONTHLY_TREND.map((m) => {
              const pct = (m.prescriptions / maxPrescriptions) * 100;
              return (
                <div key={m.month} className="flex items-center gap-3">
                  <div className="w-20 text-sm text-slate-600 text-right flex-shrink-0">
                    {m.month}
                  </div>
                  <div className="flex-1 bg-slate-100 rounded-full h-7 overflow-hidden relative">
                    <div
                      className="bg-gradient-to-r from-indigo-500 to-indigo-400 h-full rounded-full flex items-center justify-end pr-2"
                      style={{ width: `${pct}%` }}
                    >
                      <span className="text-xs text-white font-medium">{m.prescriptions} 张</span>
                    </div>
                  </div>
                  <div className="w-24 text-sm text-slate-500 text-right flex-shrink-0">
                    ¥{(m.amount / 10000).toFixed(1)}万
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索药品名称/规格"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="分类" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部分类</SelectItem>
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 药品收发统计表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            药品收发统计
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>药品编码</TableHead>
                <TableHead>药品名称</TableHead>
                <TableHead>规格</TableHead>
                <TableHead>分类</TableHead>
                <TableHead className="text-center">库存数量</TableHead>
                <TableHead className="text-center">预警线</TableHead>
                <TableHead className="text-center">单价</TableHead>
                <TableHead className="text-right">库存金额</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{s.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{s.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{s.spec}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-xs">{s.category}</Badge>
                  </TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{s.inQty}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{s.outQty}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">¥{s.stockQty.toFixed(2)}</TableCell>
                  <TableCell className="text-right text-sm font-medium text-slate-800">
                    ¥{s.amount.toFixed(2)}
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
