import { useState } from 'react';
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

const MOCK_REPORTS = [
  { id: 'RPT001', name: '门诊发药统计', type: '门诊药房', period: '2024年1月', count: 12580, amount: 456280.50, generated: '2024-01-31', status: 'done' },
  { id: 'RPT002', name: '住院摆药统计', type: '住院药房', period: '2024年1月', count: 8960, amount: 682450.80, generated: '2024-01-31', status: 'done' },
  { id: 'RPT003', name: '药品库存预警', type: '库存管理', period: '2024-01-15', count: 15, amount: 0, generated: '2024-01-15', status: 'done' },
  { id: 'RPT004', name: '处方审核合格率', type: '处方审核', period: '2024年1月', count: 21540, amount: 0, generated: '2024-01-31', status: 'done' },
  { id: 'RPT005', name: '特殊药品使用统计', type: '特殊药品', period: '2024年1月', count: 320, amount: 125600.00, generated: '2024-01-31', status: 'done' },
  { id: 'RPT006', name: '药品进销存汇总', type: '库存管理', period: '2024年1月', count: 850, amount: 1258000.00, generated: '2024-01-31', status: 'done' },
  { id: 'RPT007', name: '科室用药排名', type: '统计分析', period: '2024年1月', count: 35, amount: 0, generated: '2024-01-31', status: 'generating' },
  { id: 'RPT008', name: '抗菌药物使用强度', type: '抗菌药物', period: '2024年1月', count: 0, amount: 0, generated: '2024-01-31', status: 'done' },
];

export default function PisReportPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [reports] = useState(MOCK_REPORTS);

  const filtered = reports.filter((r) => {
    const matchKw = r.name.includes(search) || r.id.includes(search);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    return matchKw && matchType;
  });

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
  const handleDownload = (r: typeof MOCK_REPORTS[0]) => {
    toast.success(`报表 ${r.name} 已开始下载`);
  };
  const handleGenerate = () => toast.success('自定义报表生成中...');
  const handleExport = () => toast.success('报表数据已导出');

  const types = Array.from(new Set(reports.map((r) => r.type)));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">药房统计报表</h1>
            <p className="text-sm text-slate-500">药房业务数据统计与分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出数据
          </Button>
          <Button size="sm" onClick={handleGenerate}>
            <FileText className="w-4 h-4 mr-1" /> 生成报表
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center"><FileText className="w-4 h-4 text-blue-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{reports.length}</div><div className="text-xs text-slate-500">报表总数</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><Pill className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">21,540</div><div className="text-xs text-slate-500">本月处方量</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><DollarSign className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">113.8万</div><div className="text-xs text-slate-500">销售金额</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-purple-100 flex items-center justify-center"><TrendingUp className="w-4 h-4 text-purple-600" /></div>
              <div><div className="text-xl font-bold text-purple-600">+12.5%</div><div className="text-xs text-slate-500">同比增长</div></div>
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
              {types.map((t) => (
                <SelectItem key={t} value={t}>{t}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm" className="h-9">
            <Calendar className="w-4 h-4 mr-1" /> 统计周期
          </Button>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            报表列表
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
                <TableHead>记录数</TableHead>
                <TableHead>金额(元)</TableHead>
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
                  <TableCell className="text-sm text-slate-600">{r.count.toLocaleString()}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.amount > 0 ? `¥${r.amount.toLocaleString()}` : '—'}</TableCell>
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
