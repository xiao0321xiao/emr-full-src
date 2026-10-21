import { useState } from 'react';
import {
  Hand,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Users,
  Search,
  Filter,
  Download,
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

const DEPT_COMPLIANCE = [
  { dept: 'ICU', observed: 320, compliant: 308, rate: 96.3, yoy: 5.2, level: 'excellent' },
  { dept: '新生儿科', observed: 180, compliant: 172, rate: 95.6, yoy: 8.1, level: 'excellent' },
  { dept: '手术室', observed: 420, compliant: 398, rate: 94.8, yoy: 3.5, level: 'good' },
  { dept: '急诊科', observed: 280, compliant: 258, rate: 92.1, yoy: 2.8, level: 'good' },
  { dept: '呼吸内科', observed: 150, compliant: 135, rate: 90.0, yoy: 6.4, level: 'good' },
  { dept: '普外科', observed: 200, compliant: 176, rate: 88.0, yoy: -1.2, level: 'fair' },
  { dept: '心内科CCU', observed: 160, compliant: 152, rate: 95.0, yoy: 4.8, level: 'excellent' },
  { dept: '血液科', observed: 120, compliant: 110, rate: 91.7, yoy: 7.3, level: 'good' },
  { dept: '肿瘤科', observed: 140, compliant: 124, rate: 88.6, yoy: 2.1, level: 'fair' },
  { dept: '神经内科', observed: 110, compliant: 105, rate: 95.5, yoy: 6.0, level: 'excellent' },
];

const MOMENT_STATS = [
  { moment: '接触患者前', count: 480, rate: 92.5 },
  { moment: '进行清洁/无菌操作前', count: 320, rate: 96.8 },
  { moment: '接触患者后', count: 520, rate: 94.2 },
  { moment: '接触患者周围环境后', count: 380, rate: 85.3 },
  { moment: '接触血液/体液后', count: 180, rate: 98.9 },
];

const levelConfig = {
  excellent: { label: '优秀', className: 'bg-emerald-100 text-emerald-700' },
  good: { label: '良好', className: 'bg-blue-100 text-blue-700' },
  fair: { label: '一般', className: 'bg-amber-100 text-amber-700' },
  poor: { label: '较差', className: 'bg-red-100 text-red-700' },
};

export default function InfectionHandHygienePage() {
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterLevel, setFilterLevel] = useState('全部');
  const [period, setPeriod] = useState('本月');

  const filtered = DEPT_COMPLIANCE.filter((d) => {
    if (searchKeyword && !d.dept.includes(searchKeyword)) return false;
    if (filterLevel !== '全部' && d.level !== filterLevel) return false;
    return true;
  });

  const totalObserved = DEPT_COMPLIANCE.reduce((s, d) => s + d.observed, 0);
  const totalCompliant = DEPT_COMPLIANCE.reduce((s, d) => s + d.compliant, 0);
  const overallRate = ((totalCompliant / totalObserved) * 100).toFixed(1);
  const excellentCount = DEPT_COMPLIANCE.filter((d) => d.level === 'excellent').length;
  const avgRate = (DEPT_COMPLIANCE.reduce((s, d) => s + d.rate, 0) / DEPT_COMPLIANCE.length).toFixed(1);
  const maxRate = Math.max(...DEPT_COMPLIANCE.map((d) => d.rate));

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-teal-600 flex items-center justify-center">
          <Hand className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">手卫生管理</h1>
          <p className="text-sm text-slate-500">手卫生依从性监测 · 科室排行 · 五个时刻统计</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="h-9 w-32 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="本月">本月</SelectItem>
              <SelectItem value="本季度">本季度</SelectItem>
              <SelectItem value="本年">本年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" size="sm">
            <Download className="w-4 h-4 mr-1" />
            导出报表
          </Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden border-l-4 border-l-teal-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Hand className="w-4 h-4 text-teal-500" />
              总体依从率
            </div>
            <div className="text-2xl font-bold text-teal-600 mt-1">{overallRate}%</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 同比 +4.3%
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-emerald-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <CheckCircle className="w-4 h-4 text-emerald-500" />
              优秀科室
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">{excellentCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              / {DEPT_COMPLIANCE.length} 个科室
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-blue-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Users className="w-4 h-4 text-blue-500" />
              观察次数
            </div>
            <div className="text-2xl font-bold text-blue-600 mt-1">{totalObserved.toLocaleString()}</div>
            <div className="text-xs text-slate-400 mt-1">本月监测</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden border-l-4 border-l-amber-500">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              待改进科室
            </div>
            <div className="text-2xl font-bold text-amber-600 mt-1">
              {DEPT_COMPLIANCE.filter((d) => d.level === 'fair' || d.level === 'poor').length}
            </div>
            <div className="text-xs text-slate-400 mt-1">需重点培训</div>
          </CardContent>
        </Card>
      </div>

      {/* 五个时刻统计 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Hand className="w-4 h-4 text-teal-600" />
            手卫生五个时刻依从率
          </CardTitle>
        </CardHeader>
        <CardContent className="p-4">
          <div className="space-y-3">
            {MOMENT_STATS.map((item) => (
              <div key={item.moment} className="flex items-center gap-3">
                <div className="w-48 text-sm text-slate-600">{item.moment}</div>
                <div className="flex-1 h-7 bg-slate-100 rounded overflow-hidden relative">
                  <div
                    className={`h-full rounded transition-all duration-500 ${
                      item.rate >= 95 ? 'bg-emerald-500' : item.rate >= 90 ? 'bg-teal-500' : item.rate >= 80 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${item.rate}%` }}
                  />
                  <div className="absolute inset-0 flex items-center px-2 text-xs font-medium text-white">
                    {item.rate}%
                  </div>
                </div>
                <div className="w-24 text-right">
                  <Badge variant="outline" className="text-xs">
                    {item.count} 次
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 筛选栏 */}
      <Card className="overflow-hidden">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-3 items-center">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-slate-400" />
              <Input
                className="h-9 w-48 text-sm"
                placeholder="搜索科室"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <Select value={filterLevel} onValueChange={setFilterLevel}>
                <SelectTrigger className="h-9 w-28 text-sm">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="全部">全部等级</SelectItem>
                  <SelectItem value="excellent">优秀</SelectItem>
                  <SelectItem value="good">良好</SelectItem>
                  <SelectItem value="fair">一般</SelectItem>
                  <SelectItem value="poor">较差</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button size="sm">查询</Button>
          </div>
        </CardContent>
      </Card>

      {/* 科室依从性排行 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <Users className="w-4 h-4 text-teal-600" />
            科室手卫生依从性排行
          </CardTitle>
          <Badge variant="secondary" className="text-xs">
            平均 {avgRate}%
          </Badge>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-16">排名</TableHead>
                <TableHead>科室</TableHead>
                <TableHead className="text-center">观察次数</TableHead>
                <TableHead className="text-center">合格次数</TableHead>
                <TableHead className="text-center">依从率</TableHead>
                <TableHead>等级</TableHead>
                <TableHead className="text-center">同比变化</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered
                .sort((a, b) => b.rate - a.rate)
                .map((dept, idx) => (
                  <TableRow key={dept.dept} className="hover:bg-slate-50">
                    <TableCell className="text-center">
                      <span
                        className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold ${
                          idx < 3 ? 'bg-amber-100 text-amber-700' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {idx + 1}
                      </span>
                    </TableCell>
                    <TableCell className="font-medium text-slate-800">{dept.dept}</TableCell>
                    <TableCell className="text-center font-mono text-sm text-slate-600">{dept.observed}</TableCell>
                    <TableCell className="text-center font-mono text-sm text-emerald-600">{dept.compliant}</TableCell>
                    <TableCell className="text-center">
                      <div className="w-full max-w-32 mx-auto">
                        <div className="flex items-center justify-between">
                          <span
                            className={`text-sm font-semibold ${
                              dept.rate >= 95 ? 'text-emerald-600' : dept.rate >= 90 ? 'text-teal-600' : 'text-amber-600'
                            }`}
                          >
                            {dept.rate}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-1">
                          <div
                            className={`h-full rounded-full ${
                              dept.rate >= 95 ? 'bg-emerald-500' : dept.rate >= 90 ? 'bg-teal-500' : 'bg-amber-500'
                            }`}
                            style={{ width: `${(dept.rate / maxRate) * 100}%` }}
                          />
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={`text-xs ${levelConfig[dept.level as keyof typeof levelConfig].className}`}>
                        {levelConfig[dept.level as keyof typeof levelConfig].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-center">
                      <span className={`text-sm ${dept.yoy >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                        {dept.yoy >= 0 ? (
                          <span className="flex items-center justify-center gap-0.5">
                            <TrendingUp className="w-3 h-3" />+{dept.yoy}%
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-0.5">
                            <TrendingDown className="w-3 h-3" />{dept.yoy}%
                          </span>
                        )}
                      </span>
                    </TableCell>
                    <TableCell className="text-right">
                      <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">趋势</button>
                      <button className="text-sm text-slate-500 hover:text-slate-700">详情</button>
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
