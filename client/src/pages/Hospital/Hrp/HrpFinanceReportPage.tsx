import { useState } from 'react';
import { PieChart, Search, Download, FileText, TrendingUp, TrendingDown, BarChart3, DollarSign } from 'lucide-react';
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

const MOCK_REPORTS = [
  { id: 'FIN001', name: '收入支出总表', type: '综合报表', period: '2024年1月', revenue: 2856800, expense: 2028800, profit: 828000, status: 'done', generated: '2024-02-01' },
  { id: 'FIN002', name: '资产负债表', type: '财务报表', period: '2024年1月', revenue: 0, expense: 0, profit: 0, status: 'done', generated: '2024-02-01' },
  { id: 'FIN003', name: '现金流量表', type: '财务报表', period: '2024年1月', revenue: 0, expense: 0, profit: 0, status: 'done', generated: '2024-02-01' },
  { id: 'FIN004', name: '科室成本分析', type: '成本分析', period: '2024年1月', revenue: 2856800, expense: 1856000, profit: 1000800, status: 'done', generated: '2024-02-02' },
  { id: 'FIN005', name: '医保结算月报', type: '医保报表', period: '2024年1月', revenue: 1568000, expense: 0, profit: 0, status: 'done', generated: '2024-02-03' },
  { id: 'FIN006', name: '预算执行情况', type: '预算管理', period: '2024年1月', revenue: 0, expense: 2028800, profit: 0, status: 'generating', generated: '2024-02-05' },
  { id: 'FIN007', name: '医疗收入明细表', type: '收入报表', period: '2024年1月', revenue: 2256800, expense: 0, profit: 0, status: 'done', generated: '2024-02-01' },
  { id: 'FIN008', name: '人员经费报表', type: '人力成本', period: '2024年1月', revenue: 0, expense: 1856000, profit: 0, status: 'done', generated: '2024-02-01' },
];

export default function HrpFinanceReportPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [reports] = useState(MOCK_REPORTS);

  const filtered = reports.filter((r) => {
    const matchKw = r.name.includes(search) || r.id.includes(search);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    return matchKw && matchType;
  });

  const types = Array.from(new Set(reports.map((r) => r.type)));

  const getStatusBadge = (status: string) => {
    const map: Record<string, { label: string; className: string }> = {
      done: { label: '已生成', className: 'bg-emerald-100 text-emerald-700' },
      generating: { label: '生成中', className: 'bg-amber-100 text-amber-700' },
      failed: { label: '生成失败', className: 'bg-red-100 text-red-700' },
    };
    const cfg = map[status] || map.done;
    return <Badge className={`text-xs ${cfg.className}`}>{cfg.label}</Badge>;
  };

  const handleView = (r: typeof MOCK_REPORTS[0]) => toast.info(`查看报表 ${r.name}`);
  const handleDownload = (r: typeof MOCK_REPORTS[0]) => toast.success(`报表 ${r.name} 已开始下载`);
  const handleExport = () => toast.success('财务报表数据已导出');
  const handleGenerate = () => toast.success('自定义报表生成中...');

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <PieChart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">财务报表</h1>
            <p className="text-sm text-slate-500">医院财务分析报表</p>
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

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-indigo-100 flex items-center justify-center"><FileText className="w-4 h-4 text-indigo-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{reports.length}</div><div className="text-xs text-slate-500">报表总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">285.7万</div><div className="text-xs text-slate-500">月总收入</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-rose-100 flex items-center justify-center"><TrendingDown className="w-4 h-4 text-rose-600" /></div>
              <div><div className="text-xl font-bold text-rose-600">202.9万</div><div className="text-xs text-slate-500">月总支出</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-blue-600">82.8万</div><div className="text-xs text-slate-500">月结余</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索报表名称/编号" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue placeholder="报表类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select defaultValue="2024-01">
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="周期" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="2024-01">2024年1月</SelectItem>
              <SelectItem value="2023-12">2023年12月</SelectItem>
              <SelectItem value="2023-Q4">2023年Q4</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            财务报表列表
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 个</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>报表编号</TableHead>
                <TableHead>报表名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>统计周期</TableHead>
                <TableHead>收入(元)</TableHead>
                <TableHead>支出(元)</TableHead>
                <TableHead>结余(元)</TableHead>
                <TableHead>生成时间</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.name}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{r.period}</TableCell>
                  <TableCell className="text-sm text-emerald-600">{r.revenue > 0 ? `¥${r.revenue.toLocaleString()}` : '—'}</TableCell>
                  <TableCell className="text-sm text-rose-600">{r.expense > 0 ? `¥${r.expense.toLocaleString()}` : '—'}</TableCell>
                  <TableCell className="text-sm font-semibold text-blue-600">{r.profit > 0 ? `¥${r.profit.toLocaleString()}` : '—'}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.generated}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                        查看
                      </Button>
                      {r.status === 'done' && (
                        <Button variant="ghost" size="sm" className="h-7 text-xs text-emerald-600" onClick={() => handleDownload(r)}>
                          <Download size={14} className="mr-1" /> 下载
                        </Button>
                      )}
                    </div>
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
