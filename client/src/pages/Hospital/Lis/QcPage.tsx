import { useState } from 'react';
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

const MOCK_QC_DATA = [
  { id: 'QC001', date: '2024-01-15', instrument: '生化分析仪1号', item: '葡萄糖', level: '水平1', mean: 5.5, sd: 0.2, cv: '3.6%', result: 5.6, status: 'in-control', shift: '+0.5SD' },
  { id: 'QC002', date: '2024-01-15', instrument: '生化分析仪1号', item: '胆固醇', level: '水平2', mean: 6.8, sd: 0.3, cv: '4.4%', result: 7.4, status: 'warning', shift: '+2.0SD' },
  { id: 'QC003', date: '2024-01-15', instrument: '血液分析仪', item: '白细胞', level: '正常水平', mean: 7.5, sd: 0.5, cv: '6.7%', result: 7.3, status: 'in-control', shift: '-0.4SD' },
  { id: 'QC004', date: '2024-01-15', instrument: '血液分析仪', item: '血红蛋白', level: '正常水平', mean: 145, sd: 5, cv: '3.4%', result: 142, status: 'in-control', shift: '-0.6SD' },
  { id: 'QC005', date: '2024-01-15', instrument: '免疫分析仪', item: '促甲状腺素', level: '低水平', mean: 2.5, sd: 0.3, cv: '12.0%', result: 3.2, status: 'out-of-control', shift: '+2.3SD' },
  { id: 'QC006', date: '2024-01-15', instrument: '免疫分析仪', item: '游离T4', level: '高水平', mean: 25, sd: 2, cv: '8.0%', result: 24.5, status: 'in-control', shift: '-0.25SD' },
  { id: 'QC007', date: '2024-01-15', instrument: '凝血分析仪', item: '凝血酶原时间', level: '水平1', mean: 12.5, sd: 0.5, cv: '4.0%', result: 12.8, status: 'in-control', shift: '+0.6SD' },
  { id: 'QC008', date: '2024-01-15', instrument: '凝血分析仪', item: '活化部分凝血活酶时间', level: '水平2', mean: 35, sd: 2, cv: '5.7%', result: 34.5, status: 'in-control', shift: '-0.25SD' },
  { id: 'QC009', date: '2024-01-14', instrument: '生化分析仪1号', item: '谷丙转氨酶', level: '水平1', mean: 35, sd: 3, cv: '8.6%', result: 34, status: 'in-control', shift: '-0.33SD' },
  { id: 'QC010', date: '2024-01-14', instrument: '生化分析仪1号', item: '肌酐', level: '水平2', mean: 180, sd: 8, cv: '4.4%', result: 195, status: 'out-of-control', shift: '+1.88SD' },
];

const MOCK_QC_RULES = [
  { id: 'R1', name: '1_2S', description: '一个质控结果超过±2SD，警告规则', level: 'warning', enabled: true },
  { id: 'R2', name: '1_3S', description: '一个质控结果超过±3SD，失控规则', level: 'critical', enabled: true },
  { id: 'R3', name: '2_2S', description: '两个连续质控结果同时超过+2SD或-2SD', level: 'critical', enabled: true },
  { id: 'R4', name: 'R_4S', description: '同批次两个质控结果之差超过4SD', level: 'critical', enabled: true },
  { id: 'R5', name: '4_1S', description: '4个连续的质控结果同时超过+1SD或-1SD', level: 'warning', enabled: true },
  { id: 'R6', name: '10_X', description: '10个连续的质控结果落在均值的一侧', level: 'warning', enabled: false },
];

export default function QcPage() {
  const [activeTab, setActiveTab] = useState('data');
  const [showRuleDialog, setShowRuleDialog] = useState(false);
  const [instrumentFilter, setInstrumentFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const filteredData = MOCK_QC_DATA.filter((item) => {
    const matchInst = instrumentFilter === 'all' || item.instrument.includes(instrumentFilter);
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    return matchInst && matchStatus;
  });

  const stats = {
    total: MOCK_QC_DATA.length,
    inControl: MOCK_QC_DATA.filter((d) => d.status === 'in-control').length,
    warning: MOCK_QC_DATA.filter((d) => d.status === 'warning').length,
    outOfControl: MOCK_QC_DATA.filter((d) => d.status === 'out-of-control').length,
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

  // 简化的Levey-Jennings质控图数据
  const qcChartData = [
    { day: '1月9日', value: 5.4 },
    { day: '1月10日', value: 5.3 },
    { day: '1月11日', value: 5.6 },
    { day: '1月12日', value: 5.5 },
    { day: '1月13日', value: 5.7 },
    { day: '1月14日', value: 5.2 },
    { day: '1月15日', value: 5.6 },
  ];
  const mean = 5.5;
  const sd = 0.2;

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
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出质控报表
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
            <Badge variant="secondary" className="text-xs">葡萄糖 - 水平1</Badge>
          </CardTitle>
          <div className="flex items-center gap-2">
            <Select defaultValue="bio1">
              <SelectTrigger className="w-36 h-8 text-sm">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bio1">生化分析仪1号</SelectItem>
                <SelectItem value="blood">血液分析仪</SelectItem>
                <SelectItem value="immune">免疫分析仪</SelectItem>
              </SelectContent>
            </Select>
            <Select defaultValue="glucose">
              <SelectTrigger className="w-28 h-8 text-sm">
                <SelectValue />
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
          <div className="relative h-60 bg-white border border-slate-200 rounded-lg p-4">
            {/* 质控图简化实现：用div网格模拟 */}
            <div className="relative h-full">
              {/* 控制线 */}
              <div className="absolute left-0 right-0 border-t-2 border-dashed border-red-300" style={{ top: '10%' }}>
                <span className="absolute -left-1 -top-3 text-xs text-red-500">+3SD</span>
              </div>
              <div className="absolute left-0 right-0 border-t border-amber-300" style={{ top: '30%' }}>
                <span className="absolute -left-1 -top-3 text-xs text-amber-500">+2SD</span>
              </div>
              <div className="absolute left-0 right-0 border-t border-blue-200" style={{ top: '40%' }}>
                <span className="absolute -left-1 -top-3 text-xs text-blue-400">+1SD</span>
              </div>
              <div className="absolute left-0 right-0 border-t-2 border-emerald-400" style={{ top: '50%' }}>
                <span className="absolute -left-1 -top-3 text-xs text-emerald-600 font-medium">x̄={mean}</span>
              </div>
              <div className="absolute left-0 right-0 border-t border-blue-200" style={{ top: '60%' }}>
                <span className="absolute -left-1 -top-3 text-xs text-blue-400">-1SD</span>
              </div>
              <div className="absolute left-0 right-0 border-t border-amber-300" style={{ top: '70%' }}>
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
                  points={qcChartData.map((d, i) => {
                    const x = ((i + 0.5) / qcChartData.length) * 100;
                    const deviation = (d.value - mean) / sd;
                    const y = 50 - deviation * (40 / 3); // 每SD约13.3%高度
                    return `${x}%,${y}%`;
                  }).join(' ')}
                />
                {qcChartData.map((d, i) => {
                  const x = ((i + 0.5) / qcChartData.length) * 100;
                  const deviation = (d.value - mean) / sd;
                  const y = 50 - deviation * (40 / 3);
                  return (
                    <circle
                      key={i}
                      cx={`${x}%`}
                      cy={`${y}%`}
                      r="4"
                      fill={Math.abs(deviation) >= 2 ? '#ef4444' : '#3b82f6'}
                    />
                  );
                })}
              </svg>

              {/* X轴标签 */}
              <div className="absolute bottom-0 left-0 right-0 flex justify-around text-xs text-slate-400">
                {qcChartData.map((d, i) => (
                  <span key={i}>{d.day}</span>
                ))}
              </div>
            </div>
          </div>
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
                <Input placeholder="搜索项目..." className="pl-8 text-sm h-8" />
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
              <Button variant="outline" size="sm" className="h-8 ml-auto">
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
                    <TableHead className="text-right">SD</TableHead>
                    <TableHead className="text-right">CV%</TableHead>
                    <TableHead className="text-right">测定值</TableHead>
                    <TableHead className="text-center">偏移</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead className="text-right">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredData.map((item) => (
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
                        <button className="text-sm text-blue-600 hover:text-blue-700">查看趋势</button>
                      </TableCell>
                    </TableRow>
                  ))}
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
              {MOCK_QC_RULES.map((rule) => (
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
              <Input placeholder="如 1_3S" />
            </div>
            <div className="space-y-2">
              <Label>规则级别</Label>
              <Select defaultValue="warning">
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="warning">警告规则</SelectItem>
                  <SelectItem value="critical">失控规则</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>规则描述</Label>
              <Input placeholder="请输入规则描述" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowRuleDialog(false)}>取消</Button>
            <Button onClick={() => setShowRuleDialog(false)}>确认添加</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
