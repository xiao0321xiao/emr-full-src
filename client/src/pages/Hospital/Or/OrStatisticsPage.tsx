import { useState } from 'react';
import { BarChart3, Calendar, Download, TrendingUp, Activity, UserCheck, Scissors, Clock } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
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

const MOCK_DEPT_STATS = [
  { dept: '心外科', count: 45, ratio: 18.5, avgDuration: '3.5h', level4: 20, level3: 18, level2: 7 },
  { dept: '普外科', count: 62, ratio: 25.4, avgDuration: '1.8h', level4: 8, level3: 28, level2: 26 },
  { dept: '骨科', count: 38, ratio: 15.6, avgDuration: '2.2h', level4: 10, level3: 20, level2: 8 },
  { dept: '神经外科', count: 22, ratio: 9.0, avgDuration: '4.0h', level4: 18, level3: 4, level2: 0 },
  { dept: '泌尿外科', count: 35, ratio: 14.3, avgDuration: '1.2h', level4: 3, level3: 15, level2: 17 },
  { dept: '妇产科', count: 28, ratio: 11.5, avgDuration: '1.5h', level4: 5, level3: 12, level2: 11 },
  { dept: '胸外科', count: 14, ratio: 5.7, avgDuration: '3.8h', level4: 10, level3: 4, level2: 0 },
];

const MOCK_SURGEON_RANK = [
  { name: '王主任', dept: '心外科', count: 28, type: '主刀', avg: '3.2h' },
  { name: '李主任', dept: '普外科', count: 35, type: '主刀', avg: '1.5h' },
  { name: '刘主任', dept: '心外科', count: 20, type: '主刀', avg: '3.8h' },
  { name: '陈主任', dept: '骨科', count: 25, type: '主刀', avg: '2.0h' },
  { name: '赵主任', dept: '神经外科', count: 15, type: '主刀', avg: '4.2h' },
];

export default function OrStatisticsPage() {
  const [period, setPeriod] = useState('month');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = MOCK_DEPT_STATS.filter((d) => deptFilter === 'all' || d.dept === deptFilter);
  const totalSurgeries = MOCK_DEPT_STATS.reduce((s, d) => s + d.count, 0);
  const totalLevel4 = MOCK_DEPT_STATS.reduce((s, d) => s + d.level4, 0);
  const avgDuration = '2.2h';
  const onTimeRate = '92%';

  const handleExport = () => toast.success('手术统计报表已导出');
  const handleRefresh = () => toast.success('统计数据已刷新');
  const handleViewDept = (dept: string) => toast.info(`查看 ${dept} 详细统计`);

  const maxCount = Math.max(...MOCK_DEPT_STATS.map((d) => d.count));

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">手术统计分析</h1>
            <p className="text-sm text-slate-500">手术量统计 · 科室排名 · 效率分析</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <TrendingUp className="w-4 h-4 mr-1" /> 刷新数据
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出报表
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center"><Scissors className="w-5 h-5 text-blue-600" /></div>
              <div><div className="text-2xl font-bold text-slate-800">{totalSurgeries}</div><div className="text-xs text-slate-500">手术总台次</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center"><Activity className="w-5 h-5 text-red-600" /></div>
              <div><div className="text-2xl font-bold text-red-600">{totalLevel4}</div><div className="text-xs text-slate-500">四级手术</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center"><Clock className="w-5 h-5 text-emerald-600" /></div>
              <div><div className="text-2xl font-bold text-slate-800">{avgDuration}</div><div className="text-xs text-slate-500">平均时长</div></div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center"><UserCheck className="w-5 h-5 text-purple-600" /></div>
              <div><div className="text-2xl font-bold text-purple-600">{onTimeRate}</div><div className="text-xs text-slate-500">准时开台率</div></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardContent className="p-3 flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-sm text-slate-500">统计周期：</span>
          </div>
          <Select value={period} onValueChange={setPeriod}>
            <SelectTrigger className="w-32 h-9 text-sm"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
              <SelectItem value="year">本年度</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-36 h-9 text-sm"><SelectValue placeholder="科室" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              {MOCK_DEPT_STATS.map((d) => (
                <SelectItem key={d.dept} value={d.dept}>{d.dept}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <div className="ml-auto text-sm text-slate-500">统计时间：2024-01-01 ~ 2024-01-31</div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="overflow-hidden lg:col-span-2">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">科室手术量排名
              <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 个科室</Badge>
            </CardTitle>
          </CardHeader>
          <div className="p-3 space-y-3">
            {filtered.map((d, idx) => (
              <div key={d.dept}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-slate-700 font-medium">
                    {idx + 1}. {d.dept}
                  </span>
                  <span className="text-slate-500">{d.count}台 ({d.ratio}%)</span>
                </div>
                <div className="h-6 bg-slate-100 rounded overflow-hidden flex items-center">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-indigo-500 rounded transition-all"
                    style={{ width: `${(d.count / maxCount) * 100}%` }}
                  />
                </div>
                <div className="flex gap-3 mt-1 text-xs text-slate-500">
                  <span>四级: {d.level4}</span>
                  <span>三级: {d.level3}</span>
                  <span>二级: {d.level2}</span>
                  <span className="ml-auto">平均时长: {d.avgDuration}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="overflow-hidden">
          <CardHeader className="py-3 px-4 border-b border-slate-200">
            <CardTitle className="text-base font-medium">主刀医生TOP5</CardTitle>
          </CardHeader>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="w-8">排名</TableHead>
                  <TableHead>医生</TableHead>
                  <TableHead>科室</TableHead>
                  <TableHead className="text-right">台数</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {MOCK_SURGEON_RANK.map((s, idx) => (
                  <TableRow key={s.name} className="hover:bg-slate-50">
                    <TableCell>
                      <Badge className={`text-xs ${idx === 0 ? 'bg-amber-500' : idx === 1 ? 'bg-slate-400' : idx === 2 ? 'bg-orange-400' : 'bg-slate-200 text-slate-600'}`}>
                        {idx + 1}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm font-medium text-slate-800">{s.name}</TableCell>
                    <TableCell className="text-xs text-slate-500">{s.dept}</TableCell>
                    <TableCell className="text-right text-sm font-medium">{s.count}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      </div>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">科室详细统计表</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>科室</TableHead>
                <TableHead>手术台次</TableHead>
                <TableHead>占比</TableHead>
                <TableHead>四级手术</TableHead>
                <TableHead>三级手术</TableHead>
                <TableHead>二级手术</TableHead>
                <TableHead>平均时长</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((d) => (
                <TableRow key={d.dept} className="hover:bg-slate-50">
                  <TableCell className="text-sm font-medium text-slate-800">{d.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{d.count}台</TableCell>
                  <TableCell className="text-sm text-slate-600">{d.ratio}%</TableCell>
                  <TableCell><Badge className="text-xs bg-red-100 text-red-700">{d.level4}台</Badge></TableCell>
                  <TableCell><Badge className="text-xs bg-amber-100 text-amber-700">{d.level3}台</Badge></TableCell>
                  <TableCell><Badge className="text-xs bg-blue-100 text-blue-700">{d.level2}台</Badge></TableCell>
                  <TableCell className="text-sm text-slate-600">{d.avgDuration}</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleViewDept(d.dept)}>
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
