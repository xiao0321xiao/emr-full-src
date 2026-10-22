import { useState } from 'react';
import { Leaf, Search, CheckCircle, XCircle, FileText, Download, AlertTriangle, ClipboardList } from 'lucide-react';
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

interface MonitorRecord {
  id: string;
  date: string;
  location: string;
  item: string;
  result: string;
  standard: string;
  status: 'pass' | 'fail' | 'pending';
  operator: string;
  method: string;
}

const MOCK_RECORDS: MonitorRecord[] = [
  { id: 'EM001', date: '2024-01-22', location: '综合ICU-1号病房', item: '空气菌落总数', result: '156 cfu/m³', standard: '≤200 cfu/m³', status: 'pass', operator: '李感控', method: '沉降法' },
  { id: 'EM002', date: '2024-01-22', location: '手术室-1号手术间', item: '空气菌落总数', result: '28 cfu/m³', standard: '≤35 cfu/m³', status: 'pass', operator: '李感控', method: '沉降法' },
  { id: 'EM003', date: '2024-01-22', location: '新生儿科-暖箱3号', item: '物体表面菌落', result: '8 cfu/cm²', standard: '≤5 cfu/cm²', status: 'fail', operator: '王感控', method: '棉拭子法' },
  { id: 'EM004', date: '2024-01-22', location: '供应中心-无菌间', item: '无菌物品抽检', result: '无菌生长', standard: '无菌生长', status: 'pass', operator: '王感控', method: '无菌检验' },
  { id: 'EM005', date: '2024-01-21', location: '口腔科-综合治疗台', item: '牙科手机消毒', result: '合格', standard: '无菌生长', status: 'pass', operator: '李感控', method: '生物监测' },
  { id: 'EM006', date: '2024-01-21', location: '透析中心-透析机5号', item: '透析用水内毒素', result: '0.12 EU/ml', standard: '≤0.25 EU/ml', status: 'pass', operator: '赵感控', method: '鲎试剂法' },
  { id: 'EM007', date: '2024-01-21', location: '内镜中心-胃镜3号', item: '内镜消毒效果', result: '8 cfu/件', standard: '≤10 cfu/件', status: 'pass', operator: '赵感控', method: '棉拭子法' },
  { id: 'EM008', date: '2024-01-20', location: '血液科-移植病房', item: '空气菌落总数', result: '85 cfu/m³', standard: '≤100 cfu/m³', status: 'pass', operator: '李感控', method: '沉降法' },
  { id: 'EM009', date: '2024-01-20', location: '检验科-生物安全柜', item: '生物安全柜效果', result: '合格', standard: '符合标准', status: 'pass', operator: '王感控', method: 'KI法' },
  { id: 'EM010', date: '2024-01-20', location: '产房-分娩室2号', item: '物体表面菌落', result: '12 cfu/cm²', standard: '≤5 cfu/cm²', status: 'fail', operator: '李感控', method: '棉拭子法' },
];

export default function EnvironmentMonitorPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateRange, setDateRange] = useState('week');
  const [records] = useState(MOCK_RECORDS);

  const filtered = records.filter((r) => {
    const matchKw = r.location.includes(search) || r.item.includes(search) || r.operator.includes(search);
    const matchStatus = statusFilter === 'all' || r.status === statusFilter;
    return matchKw && matchStatus;
  });

  const passCount = records.filter((r) => r.status === 'pass').length;
  const failCount = records.filter((r) => r.status === 'fail').length;
  const passRate = records.length > 0 ? ((passCount / records.length) * 100).toFixed(1) : '0';

  const handleView = (r: MonitorRecord) => toast.info(`查看 ${r.item} - ${r.location} 监测详情`);
  const handleExport = () => toast.success('环境监测数据已导出');
  const handleReport = () => toast.success('环境监测报告已生成');
  const handleRectify = () => toast.success('已启动整改流程');

  const getStatusBadge = (status: string) => {
    if (status === 'pass') return <Badge className="text-xs bg-emerald-100 text-emerald-700">合格</Badge>;
    if (status === 'fail') return <Badge className="text-xs bg-red-100 text-red-700">不合格</Badge>;
    return <Badge className="text-xs bg-amber-100 text-amber-700">待复核</Badge>;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-green-600 flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">环境卫生学监测</h1>
            <p className="text-sm text-slate-500">医院环境卫生监测记录</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleReport}>
            <FileText className="w-4 h-4 mr-1" /> 监测报告
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出
          </Button>
          <Button size="sm" onClick={handleRectify} disabled={failCount === 0}>
            <AlertTriangle className="w-4 h-4 mr-1" /> 整改追踪
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <ClipboardList className="w-4 h-4 text-blue-500" />
              监测总数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{records.length}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              合格数
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{passCount}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-red-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <XCircle className="w-4 h-4 text-red-500" />
              不合格
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{failCount}</div>
            <div className="text-xs text-slate-400 mt-1">项次</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-amber-500" />
              合格率
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">{passRate}%</div>
            <div className="text-xs text-slate-400 mt-1">综合合格率</div>
          </CardContent>
        </Card>
      </div>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="relative flex-1 min-w-[200px] max-w-md">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input
              placeholder="搜索监测地点/项目"
              className="pl-8 text-sm h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="today">今日</SelectItem>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-28 h-9 text-sm"><SelectValue placeholder="结果" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部结果</SelectItem>
              <SelectItem value="pass">合格</SelectItem>
              <SelectItem value="fail">不合格</SelectItem>
              <SelectItem value="pending">待复核</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 监测记录列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            监测记录
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 条</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>监测日期</TableHead>
                <TableHead>监测地点</TableHead>
                <TableHead>监测项目</TableHead>
                <TableHead>监测结果</TableHead>
                <TableHead>判定标准</TableHead>
                <TableHead>检测方法</TableHead>
                <TableHead>监测人员</TableHead>
                <TableHead>结果判定</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((r) => (
                <TableRow key={r.id} className={`hover:bg-slate-50 ${r.status === 'fail' ? 'bg-red-50/30' : ''}`}>
                  <TableCell className="text-sm text-slate-600">{r.date}</TableCell>
                  <TableCell className="text-sm text-slate-700">{r.location}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{r.item}</TableCell>
                  <TableCell className={`text-sm font-medium ${r.status === 'fail' ? 'text-red-600' : 'text-emerald-600'}`}>
                    {r.result}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{r.standard}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.method}</TableCell>
                  <TableCell className="text-sm text-slate-600">{r.operator}</TableCell>
                  <TableCell>{getStatusBadge(r.status)}</TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-7 text-xs"
                      onClick={() => handleView(r)}
                    >
                      详情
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
