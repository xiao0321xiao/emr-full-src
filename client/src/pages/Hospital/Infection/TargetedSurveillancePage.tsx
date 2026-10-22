import { useState } from 'react';
import { Target, Search, Eye, AlertTriangle, FileText, Download, TrendingUp, Users, Activity, Baby } from 'lucide-react';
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
}

const MOCK_DATA: SurveillanceItem[] = [
  { id: 'T001', site: '呼吸机相关肺炎(VAP)', category: 'ICU', patientCount: 48, infectionCount: 3, infectionRate: '6.25%', period: '2024年1月', status: 'normal', ward: '综合ICU' },
  { id: 'T002', site: '中心静脉导管相关血流感染(CLABSI)', category: 'ICU', patientCount: 52, infectionCount: 2, infectionRate: '3.85%', period: '2024年1月', status: 'normal', ward: '综合ICU' },
  { id: 'T003', site: '导尿管相关尿路感染(CAUTI)', category: 'ICU', patientCount: 65, infectionCount: 4, infectionRate: '6.15%', period: '2024年1月', status: 'warning', ward: '综合ICU' },
  { id: 'T004', site: '手术部位感染-清洁切口', category: '外科', patientCount: 156, infectionCount: 1, infectionRate: '0.64%', period: '2024年1月', status: 'normal', ward: '普外科' },
  { id: 'T005', site: '手术部位感染-清洁-污染切口', category: '外科', patientCount: 98, infectionCount: 3, infectionRate: '3.06%', period: '2024年1月', status: 'normal', ward: '普外科' },
  { id: 'T006', site: '新生儿早发型败血症', category: '新生儿', patientCount: 85, infectionCount: 1, infectionRate: '1.18%', period: '2024年1月', status: 'normal', ward: '新生儿科' },
  { id: 'T007', site: '新生儿晚发型败血症', category: '新生儿', patientCount: 72, infectionCount: 2, infectionRate: '2.78%', period: '2024年1月', status: 'warning', ward: '新生儿科' },
  { id: 'T008', site: '呼吸机相关肺炎(VAP)', category: 'ICU', patientCount: 35, infectionCount: 2, infectionRate: '5.71%', period: '2024年1月', status: 'normal', ward: '呼吸ICU' },
  { id: 'T009', site: '腹腔感染监测', category: '外科', patientCount: 120, infectionCount: 5, infectionRate: '4.17%', period: '2024年1月', status: 'warning', ward: '肝胆外科' },
  { id: 'T010', site: '皮肤软组织感染', category: '外科', patientCount: 200, infectionCount: 3, infectionRate: '1.50%', period: '2024年1月', status: 'normal', ward: '骨科' },
];

export default function TargetedSurveillancePage() {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [period, setPeriod] = useState('month');
  const [records] = useState(MOCK_DATA);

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

  const handleView = (r: SurveillanceItem) => toast.info(`查看 ${r.site} 监测详情`);
  const handleExport = () => toast.success('监测数据已导出');
  const handleReport = () => toast.success('目标监测报告已生成');

  const getCategoryIcon = (cat: string) => {
    const map: Record<string, React.ReactNode> = {
      'ICU': <Activity className="w-4 h-4 text-red-500" />,
      '外科': <Activity className="w-4 h-4 text-blue-500" />,
      '新生儿': <Baby className="w-4 h-4 text-pink-500" />,
    };
    return map[cat] || <Target className="w-4 h-4 text-slate-500" />;
  };

  const getStatusBadge = (status: string) => {
    if (status === 'warning') {
      return <Badge className="text-xs bg-amber-100 text-amber-700">需关注</Badge>;
    }
    return <Badge className="text-xs bg-emerald-100 text-emerald-700">正常</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-red-600 flex items-center justify-center">
            <Target className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">目标性监测</h1>
            <p className="text-sm text-slate-500">重点部位医院感染监测</p>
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

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-blue-500" />
              监测病例
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalPatients}</div>
            <div className="text-xs text-slate-400 mt-1">例</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              感染例数
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{totalInfections}</div>
            <div className="text-xs text-slate-400 mt-1">例</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <TrendingUp className="w-4 h-4 text-amber-500" />
              感染率
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{overallRate}%</div>
            <div className="text-xs text-slate-400 mt-1">综合感染率</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-rose-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-rose-500" />
              预警项目
            </div>
            <div className="text-2xl font-bold text-rose-600 mt-1">{warningCount}</div>
            <div className="text-xs text-slate-400 mt-1">项需关注</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索监测部位/病区"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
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
              {categories.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 监测数据列表 */}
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
                <TableHead className="text-center">监测例数</TableHead>
                <TableHead className="text-center">感染例数</TableHead>
                <TableHead className="text-center">感染率</TableHead>
                <TableHead>监测周期</TableHead>
                <TableHead>状态</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className="hover:bg-slate-50">
                  <TableCell>
                    <div className="flex items-center gap-1.5">
                      {getCategoryIcon(r.category)}
                      <span className="text-sm text-slate-700">{r.category}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.site}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.ward}</TableCell>
                  <TableCell className="text-center text-sm text-slate-700">{r.patientCount}</TableCell>
                  <TableCell className="text-center text-sm">
                    <span className="font-medium text-red-600">{r.infectionCount}</span>
                  </TableCell>
                  <TableCell className="text-center">
                    <span className={`text-sm font-medium ${parseFloat(r.infectionRate) > 5 ? 'text-red-600' : 'text-slate-700'}`}>
                      {r.infectionRate}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{r.period}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
                      <Eye className="w-3 h-3 mr-0.5" /> 详情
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
