import { useState } from 'react';
import { Wind, Search, Eye, Download, FileText, AlertTriangle, CheckCircle, XCircle, Droplets } from 'lucide-react';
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

const MOCK_ENV = [
  { id: 'ENV001', type: '空气监测', location: 'ICU-病室', sampler: '空气沉降法', standard: '≤4CFU/皿', result: '合格', value: '2CFU/皿', date: '2024-01-15', operator: '李技师' },
  { id: 'ENV002', type: '空气监测', location: '手术室1号间', sampler: '空气沉降法', standard: '≤4CFU/皿', result: '合格', value: '1CFU/皿', date: '2024-01-15', operator: '李技师' },
  { id: 'ENV003', type: '物表监测', location: '护士站治疗台', sampler: '棉拭涂抹法', standard: '≤10CFU/cm²', result: '合格', value: '3CFU/cm²', date: '2024-01-14', operator: '王技师' },
  { id: 'ENV004', type: '物表监测', location: 'ICU病床护栏', sampler: '棉拭涂抹法', standard: '≤5CFU/cm²', result: '不合格', value: '8CFU/cm²', date: '2024-01-14', operator: '王技师' },
  { id: 'ENV005', type: '手卫生监测', location: '内科医护人员手', sampler: '棉拭涂抹法', standard: '≤10CFU/cm²', result: '合格', value: '4CFU/cm²', date: '2024-01-13', operator: '张技师' },
  { id: 'ENV006', type: '手卫生监测', location: '外科医护人员手', sampler: '棉拭涂抹法', standard: '≤10CFU/cm²', result: '合格', value: '6CFU/cm²', date: '2024-01-13', operator: '张技师' },
  { id: 'ENV007', type: '消毒液监测', location: '碘伏消毒液', sampler: '倾注法', standard: '无菌生长', result: '合格', value: '无菌生长', date: '2024-01-12', operator: '赵技师' },
  { id: 'ENV008', type: '透析液监测', location: '透析室透析液', sampler: '过滤法', standard: '≤200CFU/ml', result: '合格', value: '15CFU/ml', date: '2024-01-12', operator: '孙技师' },
  { id: 'ENV009', type: '污水监测', location: '医院污水出口', sampler: '多管发酵法', standard: '粪大肠菌群≤500MPN/L', result: '合格', value: '120MPN/L', date: '2024-01-11', operator: '周技师' },
  { id: 'ENV010', type: '灭菌效果监测', location: '供应中心高压灭菌', sampler: '生物指示剂', standard: '无生长', result: '合格', value: '无生长', date: '2024-01-10', operator: '钱技师' },
  { id: 'ENV011', type: '空气监测', location: '新生儿室', sampler: '空气沉降法', standard: '≤4CFU/皿', result: '不合格', value: '6CFU/皿', date: '2024-01-10', operator: '李技师' },
  { id: 'ENV012', type: '物表监测', location: '供应中心无菌区', sampler: '棉拭涂抹法', standard: '≤5CFU/cm²', result: '合格', value: '2CFU/cm²', date: '2024-01-09', operator: '王技师' },
];

export default function EnvironmentMonitorPage() {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [resultFilter, setResultFilter] = useState('all');
  const [records] = useState(MOCK_ENV);

  const filtered = records.filter((r) => {
    const matchKw = r.location.includes(search) || r.id.includes(search) || r.operator.includes(search);
    const matchType = typeFilter === 'all' || r.type === typeFilter;
    const matchResult = resultFilter === 'all' || r.result === resultFilter;
    return matchKw && matchType && matchResult;
  });

  const getResultBadge = (result: string) => {
    if (result === '合格') return <Badge className="text-xs bg-emerald-100 text-emerald-700">合格</Badge>;
    return <Badge className="text-xs bg-red-100 text-red-700">不合格</Badge>;
  };

  const handleView = (r: typeof MOCK_ENV[0]) => toast.info(`查看 ${r.type}-${r.location} 监测详情`);
  const handleExport = () => toast.success('环境监测数据已导出');
  const handleReport = () => toast.success('环境监测报告已生成');
  const handleRectify = () => toast.success('整改通知已下发');

  const types = Array.from(new Set(records.map((r) => r.type)));
  const failCount = records.filter((r) => r.result === '不合格').length;
  const passRate = Math.round((records.filter((r) => r.result === '合格').length / records.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-cyan-600 flex items-center justify-center">
            <Wind className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">环境监测</h1>
            <p className="text-sm text-slate-500">空气/物表/手卫生采样监测</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRectify}>
            <AlertTriangle className="w-4 h-4 mr-1" /> 整改通知
          </Button>
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 监测报告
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
              <div className="w-9 h-9 rounded-lg bg-cyan-100 flex items-center justify-center"><Droplets className="w-4 h-4 text-cyan-600" /></div>
              <div><div className="text-xl font-bold text-slate-800">{records.length}</div><div className="text-xs text-slate-500">监测样本</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-100 flex items-center justify-center"><CheckCircle className="w-4 h-4 text-emerald-600" /></div>
              <div><div className="text-xl font-bold text-emerald-600">{passRate}%</div><div className="text-xs text-slate-500">合格率</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-red-100 flex items-center justify-center"><XCircle className="w-4 h-4 text-red-600" /></div>
              <div><div className="text-xl font-bold text-red-600">{failCount}</div><div className="text-xs text-slate-500">不合格项</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-100 flex items-center justify-center"><Wind className="w-4 h-4 text-amber-600" /></div>
              <div><div className="text-xl font-bold text-amber-600">{types.length}</div><div className="text-xs text-slate-500">监测类型</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索采样地点/编号/人员" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="监测类型" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部类型</SelectItem>
              {types.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={resultFilter} onValueChange={setResultFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="结果" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部结果</SelectItem>
              <SelectItem value="合格">合格</SelectItem>
              <SelectItem value="不合格">不合格</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            环境监测记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>监测类型</TableHead>
                <TableHead>采样地点</TableHead>
                <TableHead>采样方法</TableHead>
                <TableHead>检测结果</TableHead>
                <TableHead>标准值</TableHead>
                <TableHead>检测结果</TableHead>
                <TableHead>检测人</TableHead>
                <TableHead>采样日期</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-600">{r.id}</TableCell>
                  <TableCell><Badge variant="outline" className="text-xs">{r.type}</Badge></TableCell>
                  <TableCell className="text-sm text-slate-700">{r.location}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.sampler}</TableCell>
                  <TableCell className={`text-sm font-medium ${r.result === '合格' ? 'text-emerald-600' : 'text-red-600'}`}>{r.value}</TableCell>
                  <TableCell className="text-sm text-slate-500">{r.standard}</TableCell>
                  <TableCell>{getResultBadge(r.result)}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.operator}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleView(r)}>
                      查看详情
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
