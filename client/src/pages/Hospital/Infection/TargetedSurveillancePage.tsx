import { useMemo, useState } from 'react';
import { Target, Search, Eye, AlertTriangle, FileText, Download, TrendingUp, Users, Activity, Building2 } from 'lucide-react';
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

interface InfectionCase {
  id: string;
  patientName: string;
  dept: string;
  site: string;
  date: string;
  pathogen?: string;
  type?: string;
}

interface SurveillanceItem {
  id: string;
  site: string;
  category: string;
  patientCount: number;
  infectionCount: number;
  infectionRate: string;
  period: string;
  status: string;
  ward: string;
  latestDate: string;
  patients: string[];
}

const STORAGE_KEY = 'infection_cases';

function loadCases(): InfectionCase[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as InfectionCase[]) : [];
  } catch {
    return [];
  }
}

function categoryOf(site: string): string {
  if (site.includes('肺部') || site.includes('血流') || site.includes('导管')) return '重症/导管';
  if (site.includes('手术') || site.includes('切口')) return '外科';
  if (site.includes('尿路')) return '泌尿';
  return '其他';
}

function downloadCsv(rows: SurveillanceItem[]) {
  const header = ['监测部位', '监测病区', '感染例数', '占比', '最近病例日期', '状态'];
  const lines = [header.join(',')];
  rows.forEach((r) => lines.push([r.site, r.ward, r.infectionCount, r.infectionRate, r.latestDate, r.status === 'warning' ? '需关注' : '正常'].join(',')));
  const blob = new Blob(['\ufeff' + lines.join('\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `目标性监测_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

export default function TargetedSurveillancePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [period, setPeriod] = useState('month');
  const [allCases] = useState<InfectionCase[]>(() => loadCases());

  const records = useMemo<SurveillanceItem[]>(() => {
    const now = new Date();
    const start = new Date(now);
    if (period === 'week') start.setDate(now.getDate() - 7);
    else if (period === 'month') start.setMonth(now.getMonth() - 1);
    else if (period === 'quarter') start.setMonth(now.getMonth() - 3);
    else start.setFullYear(now.getFullYear() - 1);
    const startText = start.toISOString().slice(0, 10);
    const cases = allCases.filter((c) => !c.date || c.date >= startText);
    const groups = new Map<string, InfectionCase[]>();
    cases.forEach((c) => {
      const key = `${c.dept || '未填写科室'}|${c.site || '未填写部位'}`;
      const list = groups.get(key) ?? [];
      list.push(c);
      groups.set(key, list);
    });
    const total = cases.length;
    return Array.from(groups.entries())
      .map(([key, list]) => {
        const [ward, site] = key.split('|');
        const latestDate = list.map((c) => c.date).filter(Boolean).sort().pop() ?? '—';
        return {
          id: key,
          site,
          category: categoryOf(site),
          patientCount: list.length,
          infectionCount: list.length,
          infectionRate: total > 0 ? `${((list.length / total) * 100).toFixed(1)}%` : '0%',
          period: period === 'week' ? '本周' : period === 'month' ? '本月' : period === 'quarter' ? '本季度' : '本年',
          status: list.length >= 3 ? 'warning' : 'normal',
          ward,
          latestDate,
          patients: list.map((c) => c.patientName).filter(Boolean),
        } as SurveillanceItem;
      })
      .sort((a, b) => b.infectionCount - a.infectionCount);
  }, [allCases, period]);

  const filtered = records.filter((r) => {
    const matchKw = r.site.includes(search) || r.ward.includes(search);
    const matchCategory = categoryFilter === 'all' || r.category === categoryFilter;
    return matchKw && matchCategory;
  });

  const categories = Array.from(new Set(records.map((r) => r.category)));
  const totalPatients = records.reduce((s, r) => s + r.patientCount, 0);
  const totalInfections = records.reduce((s, r) => s + r.infectionCount, 0);
  const overallRate = totalPatients > 0 ? ((totalInfections / totalPatients) * 100).toFixed(2) : '0';
  const warningCount = records.filter((r) => r.status === 'warning').length;
  const wardCount = new Set(records.map((r) => r.ward)).size;

  const handleView = (r: SurveillanceItem) =>
    toast.info(`${r.site} · ${r.ward}：${r.infectionCount} 例（${r.patients.join('、') || '无病例'}），最近 ${r.latestDate}`);
  const handleExport = () => {
    if (filtered.length === 0) {
      toast.info('暂无可导出的目标监测数据');
      return;
    }
    downloadCsv(filtered);
    toast.success('目标监测数据已导出');
  };
  const handleReport = () => {
    if (records.length === 0) {
      toast.info('暂无感染病例，无法生成监测报告');
      return;
    }
    const text = [
      '奶龙国奶蛙市第一人民医院 目标性监测报告',
      `统计周期：${records[0]?.period ?? ''}`,
      `感染病例 ${totalInfections} 例，涉及病区 ${wardCount} 个，重点部位 ${records.length} 项，需关注 ${warningCount} 项。`,
      '',
      ...records.map((r) => `${r.ward}｜${r.site}｜${r.infectionCount} 例｜占比 ${r.infectionRate}｜${r.status === 'warning' ? '需关注' : '正常'}`),
    ].join('\n');
    const blob = new Blob(['\ufeff' + text], { type: 'text/plain;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `目标性监测报告_${new Date().toISOString().slice(0, 10)}.txt`;
    link.click();
    URL.revokeObjectURL(link.href);
    toast.success('监测报告已生成');
  };

  const getCategoryIcon = (cat: string) => {
    const map: Record<string, React.ReactNode> = {
      '重症/导管': <Activity className="w-4 h-4 text-red-500" />,
      '外科': <Activity className="w-4 h-4 text-blue-500" />,
      '泌尿': <Building2 className="w-4 h-4 text-emerald-500" />,
    };
    return map[cat] || <Target className="w-4 h-4 text-slate-500" />;
  };

  const getStatusBadge = (status: string) =>
    status === 'warning' ? (
      <Badge className="text-xs bg-amber-100 text-amber-700">需关注</Badge>
    ) : (
      <Badge className="text-xs bg-emerald-100 text-emerald-700">正常</Badge>
    );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">目标性监测</h1>
            <p className="text-sm text-slate-500">按感染病例自动汇总重点部位与病区</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 监测报告
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Users className="w-4 h-4 text-blue-500" />感染病例</div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalInfections}</div>
            <div className="text-xs text-slate-400 mt-1">例</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><Building2 className="w-4 h-4 text-emerald-500" />涉及病区</div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{wardCount}</div>
            <div className="text-xs text-slate-400 mt-1">个</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><TrendingUp className="w-4 h-4 text-amber-500" />病例占比</div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{overallRate}%</div>
            <div className="text-xs text-slate-400 mt-1">全部病例构成比</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500"><AlertTriangle className="w-4 h-4 text-rose-500" />预警项目</div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{warningCount}</div>
            <div className="text-xs text-slate-400 mt-1">同病区同部位≥3 例</div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input placeholder="搜索监测部位/病区" className="pl-8 text-sm h-9" value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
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
              {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            目标监测数据
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 项</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>监测类别</TableHead>
                <TableHead>监测部位</TableHead>
                <TableHead>监测病区</TableHead>
                <TableHead className="text-center">感染例数</TableHead>
                <TableHead className="text-center">病例占比</TableHead>
                <TableHead>最近病例</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="py-10 text-center text-sm text-slate-400">
                    暂无可统计的感染病例，请先在“感染病例监测”录入
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50">
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        {getCategoryIcon(r.category)}
                        <span className="text-sm text-slate-700">{r.category}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{r.site}</TableCell>
                    <TableCell className="text-sm text-slate-600">{r.ward}</TableCell>
                    <TableCell className="text-center text-sm font-medium text-red-600">{r.infectionCount}</TableCell>
                    <TableCell className="text-center text-sm text-slate-700">{r.infectionRate}</TableCell>
                    <TableCell className="text-sm text-slate-500">{r.latestDate}</TableCell>
                    <TableCell>{getStatusBadge(r.status)}</TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => handleView(r)}>
                        <Eye className="w-3 h-3 mr-0.5" /> 详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
