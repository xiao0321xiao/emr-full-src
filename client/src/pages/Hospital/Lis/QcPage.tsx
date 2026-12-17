import { useEffect, useState, useMemo } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Settings,
  Plus,
  Search,
  TrendingUp,
  TrendingDown,
  Clock,
  Edit,
  Trash2,
  Download,
  RefreshCw,
} from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Input } from '@client/src/components/ui/input';
import { Badge } from '@client/src/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@client/src/components/ui/tabs';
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
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

interface QcDataItem {
  id: string;
  date: string;
  instrument: string;
  item: string;
  level: string;
  mean: number;
  sd: number;
  cv: string;
  result: number;
  status: 'in-control' | 'warning' | 'out-of-control';
  shift: string;
}

interface QcRule {
  id: string;
  name: string;
  description: string;
  level: 'warning' | 'critical';
  enabled: boolean;
}

function loadQcData(): QcDataItem[] {
  try {
    const raw = localStorage.getItem('lis_qc_records');
    return raw ? (JSON.parse(raw) as QcDataItem[]) : [];
  } catch {
    return [];
  }
}

const INITIAL_QC_RULES: QcRule[] = [
  { id: 'R1', name: '1_2S', description: '一个质控结果超过±2SD，警告规则', level: 'warning', enabled: true },
  { id: 'R2', name: '1_3S', description: '一个质控结果超过±3SD，失控规则', level: 'critical', enabled: true },
  { id: 'R3', name: '2_2S', description: '两个连续质控结果同时超过+2SD或-2SD', level: 'critical', enabled: true },
  { id: 'R4', name: 'R_4S', description: '同批次两个质控结果之差超过4SD', level: 'critical', enabled: true },
  { id: 'R5', name: '4_1S', description: '4个连续的质控结果同时超过+1SD或-1SD', level: 'warning', enabled: true },
  { id: 'R6', name: '10_X', description: '10个连续的质控结果落在均值的一侧', level: 'warning', enabled: false },
];

function loadQcRules(): QcRule[] {
  try {
    const raw = localStorage.getItem('lis_qc_rules');
    return raw ? (JSON.parse(raw) as QcRule[]) : INITIAL_QC_RULES;
  } catch {
    return INITIAL_QC_RULES;
  }
}

// 仪器-项目显示名映射（真实记录按显示名存储与筛选）
const INSTRUMENT_NAMES: Record<string, string> = {
  bio1: '生化分析仪1号',
  blood: '血液分析仪',
  immune: '免疫分析仪',
};

const ITEM_NAMES: Record<string, string> = {
  glucose: '葡萄糖',
  cholesterol: '胆固醇',
  alt: '谷丙转氨酶',
};

interface QcChartPoint {
  day: string;
  value: number;
}

function toChartPoints(records: QcDataItem[]): QcChartPoint[] {
  const sorted = [...records].sort((a, b) => a.date.localeCompare(b.date));
  const recent = sorted.slice(-20);
  return recent.map((r) => {
    const parts = r.date.split('-');
    const day = parts.length === 3 ? `${Number(parts[1])}月${Number(parts[2])}日` : r.date;
    return { day, value: r.result };
  });
}

function exportQcToCsv(data: QcDataItem[], filename: string) {
  if (data.length === 0) {
    toast.warning('暂无质控数据可导出');
    return;
  }
  const headers = ['日期', '仪器', '检验项目', '质控水平', '靶值', '标准差 SD', '变异系数 CV%', '测定值', '偏移', '状态'];
  const statusMap: Record<string, string> = {
    'in-control': '在控',
    'warning': '警告',
    'out-of-control': '失控',
  };
  const rows = data.map((item) => [
    item.date,
    item.instrument,
    item.item,
    item.level,
    String(item.mean),
    String(item.sd),
    item.cv,
    String(item.result),
    item.shift,
    statusMap[item.status] || item.status,
  ]);
  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  toast.success('质控报表导出成功');
}

export default function QcPage() {
  const [activeTab, setActiveTab] = useState('data');
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [showTrendDialog, setShowTrendDialog] = useState(false);
  const [trendItem, setTrendItem] = useState<QcDataItem | null>(null);
  const [instrumentFilter, setInstrumentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchKw, setSearchKw] = useState('');

  // 质控图仪器/项目选择器（初始为空，选后按真实记录生成）
  const [chartInstrument, setChartInstrument] = useState('');
  const [chartItem, setChartItem] = useState('');

  // 质控记录（本地持久化）
  const [qcData, setQcData] = useState<QcDataItem[]>(() => loadQcData());
  const [showDataDialog, setShowDataDialog] = useState(false);
  const [dataForm, setDataForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    instrument: INSTRUMENT_NAMES.bio1,
    item: ITEM_NAMES.glucose,
    level: '中水平',
    mean: '',
    sd: '',
    result: '',
  });

  useEffect(() => {
    localStorage.setItem('lis_qc_records', JSON.stringify(qcData));
  }, [qcData]);

  // 规则列表（可新增）
  const [qcRules, setQcRules] = useState<QcRule[]>(() => loadQcRules());
  const [newRuleName, setNewRuleName] = useState('');
  const [newRuleLevel, setNewRuleLevel] = useState<'warning' | 'critical'>('warning');
  const [newRuleDesc, setNewRuleDesc] = useState('');

  useEffect(() => {
    localStorage.setItem('lis_qc_rules', JSON.stringify(qcRules));
  }, [qcRules]);

  const filteredData = qcData.filter((item) => {
    const matchInst = instrumentFilter === 'all' || item.instrument.includes(instrumentFilter);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchKw = !searchKw || item.item.includes(searchKw) || item.instrument.includes(searchKw);
    return matchInst && matchStatus && matchKw;
  });

  const stats = {
    total: qcData.length,
    inControl: qcData.filter((d) => d.status === 'in-control').length,
    warning: qcData.filter((d) => d.status === 'warning').length,
    outOfControl: qcData.filter((d) => d.status === 'out-of-control').length,
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'in-control':
        return <Badge variant="default" className="text-xs bg-emerald-500">在控</Badge>;
      case 'warning':
        return <Badge variant="secondary" className="text-xs bg-amber-500 text-white">警告</Badge>;
      case 'out-of-control':
        return <Badge variant="destructive" className="text-xs">失控</Badge>;
      default:
        return null;
    }
  };

  // 基于当前仪器和项目的真实质控记录生成质控图
  const { qcChartData, mean, sd } = useMemo(() => {
    if (!chartInstrument || !chartItem) {
      return { qcChartData: [] as QcChartPoint[], mean: 0, sd: 0 };
    }
    const instrumentName = INSTRUMENT_NAMES[chartInstrument];
    const itemName = ITEM_NAMES[chartItem];
    const matched = qcData
      .filter((r) => r.instrument === instrumentName && r.item === itemName)
      .sort((a, b) => a.date.localeCompare(b.date));
    if (matched.length === 0) {
      return { qcChartData: [] as QcChartPoint[], mean: 0, sd: 0 };
    }
    const latest = matched[matched.length - 1];
    return {
      qcChartData: toChartPoints(matched),
      mean: latest.mean,
      sd: latest.sd,
    };
  }, [chartInstrument, chartItem, qcData]);

  // 趋势图数据（查看趋势按钮），同一仪器+项目的历史记录
  const trendChartData = useMemo(() => {
    if (!trendItem) return { data: [] as QcChartPoint[], mean: 0, sd: 0 };
    const matched = qcData
      .filter((r) => r.instrument === trendItem.instrument && r.item === trendItem.item && r.level === trendItem.level)
      .sort((a, b) => a.date.localeCompare(b.date));
    return {
      data: toChartPoints(matched),
      mean: trendItem.mean,
      sd: trendItem.sd,
    };
  }, [trendItem, qcData]);

  const handleRefresh = () => {
    setQcData(loadQcData());
    toast.success('已重新读取质控记录');
  };

  const handleAddData = () => {
    const meanVal = Number(dataForm.mean);
    const sdVal = Number(dataForm.sd);
    const resultVal = Number(dataForm.result);
    if (!Number.isFinite(meanVal) || meanVal === 0 || !Number.isFinite(sdVal) || sdVal <= 0 || !Number.isFinite(resultVal)) {
      toast.error('请填写正确的靶值、SD 与测定值');
      return;
    }
    const deviation = (resultVal - meanVal) / sdVal;
    const status: QcDataItem['status'] = Math.abs(deviation) > 3 ? 'out-of-control' : Math.abs(deviation) > 2 ? 'warning' : 'in-control';
    const record: QcDataItem = {
      id: `QC${Date.now()}`,
      date: dataForm.date,
      instrument: dataForm.instrument,
      item: dataForm.item,
      level: dataForm.level,
      mean: meanVal,
      sd: sdVal,
      cv: `${((sdVal / Math.abs(meanVal)) * 100).toFixed(1)}%`,
      result: resultVal,
      status,
      shift: `${deviation >= 0 ? '+' : ''}${deviation.toFixed(2)}SD`,
    };
    setQcData((prev) => [record, ...prev]);
    setShowDataDialog(false);
    setDataForm((f) => ({ ...f, mean: '', sd: '', result: '' }));
    toast.success('质控数据已录入');
  };

  const handleExport = () => {
    exportQcToCsv(filteredData, `质控报表_${new Date().toISOString().slice(0, 10)}.csv`);
  };

  const handleViewTrend = (item: QcDataItem) => {
    setTrendItem(item);
    setShowTrendDialog(true);
  };

  const handleAddRule = () => {
    if (!newRuleName.trim()) {
      toast.error('请输入规则名称');
      return;
    }
    const newRule: QcRule = {
      id: `R${Date.now()}`,
      name: newRuleName.trim(),
      description: newRuleDesc.trim() || '自定义规则',
      level: newRuleLevel,
      enabled: true,
    };
    setQcRules((prev) => [...prev, newRule]);
    setShowRuleDialog(false);
    setNewRuleName('');
    setNewRuleLevel('warning');
    setNewRuleDesc('');
    toast.success('规则添加成功');
  };

  const renderQcChart = (data: QcChartPoint[], meanVal: number, sdVal: number) => {
    if (data.length === 0 || sdVal === 0) {
      return (
        <div className="relative h-60 bg-white border border-slate-200 rounded-lg p-4 flex items-center justify-center">
          <span className="text-sm text-slate-400">暂无质控数据</span>
        </div>
      );
    }
    return (
      <div className="relative h-60 bg-white border border-slate-200 rounded-lg p-4">
        <div className="relative h-full">
          {/* 控制线 */}
          <div className="absolute left-0 right-0 border-t-2 border-dashed border-red-300" style={{ top: '10%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-red-500">+3SD</span>
          </div>
          <div className="absolute left-0 right-0 border-t border-amber-300" style={{ top: '23.3%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-amber-500">+2SD</span>
          </div>
          <div className="absolute left-0 right-0 border-t border-blue-200" style={{ top: '36.7%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-blue-400">+1SD</span>
          </div>
          <div className="absolute left-0 right-0 border-t-2 border-emerald-400" style={{ top: '50%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-emerald-600 font-medium">x̄={meanVal}</span>
          </div>
          <div className="absolute left-0 right-0 border-t border-blue-200" style={{ top: '63.3%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-blue-400">-1SD</span>
          </div>
          <div className="absolute left-0 right-0 border-t border-amber-300" style={{ top: '76.7%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-amber-500">-2SD</span>
          </div>
          <div className="absolute left-0 right-0 border-t-2 border-dashed border-red-300" style={{ top: '90%' }}>
            <span className="absolute -left-1 -top-3 text-xs text-red-500">-3SD</span>
          </div>

          {/* 数据点连线 */}
          <svg className="absolute inset-0 w-full h-full" preserveAspectRatio="none">
            <polyline
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
              points={data.map((d, i) => {
                const x = ((i + 0.5) / data.length) * 100;
                const deviation = (d.value - meanVal) / sdVal;
                const y = 50 - deviation * (40 / 3);
                return `${x}%,${y}%`;
              }).join(' ')}
            />
            {data.map((d, i) => {
              const x = ((i + 0.5) / data.length) * 100;
              const deviation = (d.value - meanVal) / sdVal;
              const y = 50 - deviation * (40 / 3);
              const isOut = Math.abs(deviation) >= 2;
              return (
                <circle
                  key={i}
                  cx={`${x}%`}
                  cy={`${y}%`}
                  r="4"
                  fill={isOut ? '#ef4444' : '#3b82f6'}
                />
              );
            })}
          </svg>

          {/* X轴标签（只显示前几个和后几个，避免拥挤） */}
          <div className="absolute bottom-0 left-0 right-0 flex justify-around text-xs text-slate-400">
            {data.filter((_, i) => i % 4 === 0 || i === data.length - 1).map((d, i) => (
              <span key={i}>{d.day}</span>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">质控管理</h1>
            <p className="text-sm text-slate-500">室内质控数据 · 质控规则配置</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="w-4 h-4 mr-1" />
            刷新
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" />
            导出质控报表
          </Button>
          <Button size="sm" onClick={() => setShowDataDialog(true)}>
            <Plus className="w-4 h-4 mr-1" />
            录入质控数据
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Activity className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-slate-800">{stats.total}</div>
                <div className="text-xs text-slate-500">今日质控总数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-emerald-600">{stats.inControl}</div>
                <div className="text-xs text-slate-500">在控项目</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-amber-600">{stats.warning}</div>
                <div className="text-xs text-slate-500">警告项目</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.outOfControl}</div>
                <div className="text-xs text-slate-500">失控项目</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 质控图（简化版） */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-600" />
            Levey-Jennings 质控图
            {chartInstrument && chartItem && (
              <Badge variant="secondary" className="text-xs">
                {INSTRUMENT_NAMES[chartInstrument]} - {ITEM_NAMES[chartItem]}
              </Badge>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select value={chartInstrument} onValueChange={setChartInstrument}>
              <SelectTrigger className="w-36 h-8 text-sm">
                <SelectValue placeholder="选择仪器" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bio1">生化分析仪1号</SelectItem>
                <SelectItem value="blood">血液分析仪</SelectItem>
                <SelectItem value="immune">免疫分析仪</SelectItem>
              </SelectContent>
            </Select>
            <Select value={chartItem} onValueChange={setChartItem}>
              <SelectTrigger className="w-28 h-8 text-sm">
                <SelectValue placeholder="选择项目" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="glucose">葡萄糖</SelectItem>
                <SelectItem value="cholesterol">胆固醇</SelectItem>
                <SelectItem value="alt">谷丙转氨酶</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent className="p-4">
          {renderQcChart(qcChartData, mean, sd)}
        </CardContent>
      </Card>

      {/* 质控数据 / 规则配置 标签页 */}
      <Card className="overflow-hidden">
        <div className="border-b border-slate-200 px-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="gap-1 bg-transparent h-auto py-0">
              <TabsTrigger
                value="data"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                室内质控数据
              </TabsTrigger>
              <TabsTrigger
                value="rules"
                className="data-[state=active]:bg-transparent data-[state=active]:text-blue-600 data-[state=active]:border-b-2 data-[state=active]:border-blue-600 data-[state=active]:shadow-none rounded-none h-10"
              >
                <Settings className="w-4 h-4 mr-1" />
                质控规则配置
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {activeTab === 'data' && (
          <>
            <div className="p-3 flex items-center gap-2 border-b border-slate-100 bg-slate-50">
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <Input
                  placeholder="搜索项目..."
                  className="pl-8 text-sm h-8"
                  value={searchKw}
                  onChange={(e) => setSearchKw(e.target.value)}
                />
              </div>
              <Select value={instrumentFilter} onValueChange={setInstrumentFilter}>
                <SelectTrigger className="w-40 h-8 text-sm">
                  <SelectValue placeholder="全部仪器" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部仪器</SelectItem>
                  <SelectItem value="生化">生化分析仪</SelectItem>
                  <SelectItem value="血液">血液分析仪</SelectItem>
                  <SelectItem value="免疫">免疫分析仪</SelectItem>
                  <SelectItem value="凝血">凝血分析仪</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32 h-8 text-sm">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="in-control">在控</SelectItem>
                  <SelectItem value="warning">警告</SelectItem>
                  <SelectItem value="out-of-control">失控</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" className="h-8 ml-auto" onClick={handleRefresh}>
                <RefreshCw className="w-4 h-4 mr-1" />
                刷新
              </Button>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50">
                    <TableHead>日期</TableHead>
                    <TableHead>仪器</TableHead>
                    <TableHead>检验项目</TableHead>
                    <TableHead>质控水平</TableHead>
                    <TableHead className="text-right">靶值</TableHead>
<TableHead className="text-right">标准差 SD</TableHead>
                     <TableHead className="text-right">变异系数 CV%</TableHead>
                    <TableHead className="text-right">测定值</TableHead>
                    <TableHead className="text-center">偏移</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={11} className="text-center py-8 text-sm text-slate-400">
                        暂无质控数据
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredData.map((item) => (
                      <TableRow key={item.id} className="hover:bg-slate-50">
                        <TableCell className="text-sm text-slate-600">{item.date}</TableCell>
                        <TableCell className="text-sm text-slate-600">{item.instrument}</TableCell>
                        <TableCell className="font-medium text-slate-800">{item.item}</TableCell>
                        <TableCell className="text-sm text-slate-600">{item.level}</TableCell>
                        <TableCell className="text-right text-sm text-slate-600">{item.mean}</TableCell>
                        <TableCell className="text-right text-sm text-slate-600">{item.sd}</TableCell>
                        <TableCell className="text-right text-sm text-slate-600">{item.cv}</TableCell>
                        <TableCell className={`text-right font-medium ${
                          item.status === 'out-of-control' ? 'text-red-600' :
                          item.status === 'warning' ? 'text-amber-600' : 'text-slate-800'
                        }`}>
                          {item.result}
                        </TableCell>
                        <TableCell className="text-center text-sm">
                          <span className={
                            item.shift.startsWith('+') && parseFloat(item.shift) >= 2 ? 'text-red-600' :
                            item.shift.startsWith('-') && parseFloat(item.shift) <= -2 ? 'text-red-600' :
                            'text-slate-600'
                          }>
                            {item.shift}
                          </span>
                        </TableCell>
                        <TableCell>{getStatusBadge(item.status)}</TableCell>
                        <TableCell className="text-right">
                          <button
                            className="text-sm text-blue-600 hover:text-blue-700"
                            onClick={() => handleViewTrend(item)}
                          >
                            查看趋势
                          </button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </>
        )}

        {activeTab === 'rules' && (
          <div className="p-4">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-medium text-slate-700">Westgard 多规则质控</h4>
              <Button size="sm" onClick={() => setShowRuleDialog(true)}>
                <Plus className="w-4 h-4 mr-1" />
                新增规则
              </Button>
            </div>
            <div className="space-y-2">
              {qcRules.map((rule) => (
                <div
                  key={rule.id}
                  className="flex items-center gap-4 p-3 rounded-lg border border-slate-200 hover:bg-slate-50"
                >
                  <div className={`w-14 h-14 rounded-lg flex items-center justify-center font-bold text-white ${
                    rule.level === 'critical' ? 'bg-red-500' : 'bg-amber-500'
                  }`}>
                    {rule.name.replace('_', '')}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-slate-800">
                      {rule.name} 规则
                      <Badge variant="outline" className={`ml-2 text-xs ${
                        rule.level === 'critical' ? 'text-red-600 border-red-300' : 'text-amber-600 border-amber-300'
                      }`}>
                        {rule.level === 'critical' ? '失控规则' : '警告规则'}
                      </Badge>
                    </div>
                    <div className="text-sm text-slate-500 mt-0.5">{rule.description}</div>
                  </div>
                  <Badge variant={rule.enabled ? 'default' : 'secondary'} className="text-xs">
                    {rule.enabled ? '已启用' : '已停用'}
                  </Badge>
                  <div className="flex items-center gap-1">
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button size="sm" variant="ghost" className="h-7 w-7 p-0 text-red-500">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 新增规则弹窗 */}
      <Dialog open={showRuleDialog} onOpenChange={setShowRuleDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>新增质控规则</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>规则名称</Label>
              <Input
                placeholder="如 1_3S"
                value={newRuleName}
                onChange={(e) => setNewRuleName(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>规则级别</Label>
              <Select
                value={newRuleLevel}
                onValueChange={(v) => setNewRuleLevel(v as 'warning' | 'critical')}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="warning">警告规则</SelectItem>
                  <SelectItem value="critical">失控规则</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>规则描述</Label>
              <Input
                placeholder="请输入规则描述"
                value={newRuleDesc}
                onChange={(e) => setNewRuleDesc(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => {
              setShowRuleDialog(false);
              setNewRuleName('');
              setNewRuleLevel('warning');
              setNewRuleDesc('');
            }}>取消</Button>
            <Button onClick={handleAddRule}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 查看趋势 Dialog */}
      <Dialog open={showTrendDialog} onOpenChange={setShowTrendDialog}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-600" />
              质控趋势图
              {trendItem && (
                <Badge variant="secondary" className="text-xs ml-2">
                  {trendItem.instrument} - {trendItem.item} ({trendItem.level})
                </Badge>
              )}
            </DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {renderQcChart(trendChartData.data, trendChartData.mean, trendChartData.sd)}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowTrendDialog(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 录入质控数据 Dialog */}
      <Dialog open={showDataDialog} onOpenChange={setShowDataDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>录入质控数据</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-sm">
            <div className="space-y-1">
              <Label className="text-slate-500">质控日期</Label>
              <Input type="date" value={dataForm.date} onChange={(e) => setDataForm((f) => ({ ...f, date: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500">仪器</Label>
              <Select value={dataForm.instrument} onValueChange={(v) => setDataForm((f) => ({ ...f, instrument: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(INSTRUMENT_NAMES).map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500">检验项目</Label>
              <Select value={dataForm.item} onValueChange={(v) => setDataForm((f) => ({ ...f, item: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.values(ITEM_NAMES).map((name) => <SelectItem key={name} value={name}>{name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1">
              <Label className="text-slate-500">质控水平</Label>
              <Select value={dataForm.level} onValueChange={(v) => setDataForm((f) => ({ ...f, level: v }))}>
                <SelectTrigger className="h-9 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="低水平">低水平</SelectItem>
                  <SelectItem value="中水平">中水平</SelectItem>
                  <SelectItem value="高水平">高水平</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-slate-500">靶值</Label>
                <Input type="number" value={dataForm.mean} onChange={(e) => setDataForm((f) => ({ ...f, mean: e.target.value }))} className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-500">SD</Label>
                <Input type="number" value={dataForm.sd} onChange={(e) => setDataForm((f) => ({ ...f, sd: e.target.value }))} className="h-9 text-sm" />
              </div>
              <div className="space-y-1">
                <Label className="text-slate-500">测定值</Label>
                <Input type="number" value={dataForm.result} onChange={(e) => setDataForm((f) => ({ ...f, result: e.target.value }))} className="h-9 text-sm" />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setShowDataDialog(false)}>取消</Button>
            <Button size="sm" onClick={handleAddData}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
