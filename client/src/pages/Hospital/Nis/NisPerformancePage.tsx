import { useState } from 'react';
import { BarChart3, Calendar, Download, TrendingUp, Users, Clock, FileText, Award } from 'lucide-react';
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

const MOCK_PERFORMANCE = [
  { id: 1, nurse: '张护士', dept: '心内科', tasks: 145, patients: 42, docs: 86, overtime: 12, score: 92, rank: 1 },
  { id: 2, nurse: '王护士', dept: '心内科', tasks: 138, patients: 38, docs: 92, overtime: 16, score: 88, rank: 2 },
  { id: 3, nurse: '李护士', dept: '心内科', tasks: 125, patients: 40, docs: 78, overtime: 8, score: 85, rank: 3 },
  { id: 4, nurse: '钱护士', dept: '心内科', tasks: 118, patients: 35, docs: 72, overtime: 10, score: 82, rank: 4 },
  { id: 5, nurse: '赵护士', dept: '心内科', tasks: 110, patients: 36, docs: 68, overtime: 6, score: 78, rank: 5 },
  { id: 6, nurse: '孙护士', dept: '心内科', tasks: 98, patients: 30, docs: 65, overtime: 4, score: 75, rank: 6 },
  { id: 7, nurse: '周护士', dept: '心内科', tasks: 92, patients: 28, docs: 60, overtime: 5, score: 72, rank: 7 },
  { id: 8, nurse: '吴护士', dept: '心内科', tasks: 85, patients: 25, docs: 55, overtime: 3, score: 68, rank: 8 },
];

export default function NisPerformancePage() {
  const [period, setPeriod] = useState('month');
  const [deptFilter, setDeptFilter] = useState('all');

  const filtered = MOCK_PERFORMANCE.filter((p) => deptFilter === 'all' || p.dept === deptFilter);

  const totalTasks = filtered.reduce((sum, p) => sum + p.tasks, 0);
  const avgScore = filtered.length > 0 ? Math.round(filtered.reduce((sum, p) => sum + p.score, 0) / filtered.length) : 0;
  const totalOvertime = filtered.reduce((sum, p) => sum + p.overtime, 0);
  const totalDocs = filtered.reduce((sum, p) => sum + p.docs, 0);

  const getRankBadge = (rank: number) => {
    if (rank === 1) return <Badge className="bg-amber-500 text-white text-xs">第1名</Badge>;
    if (rank === 2) return <Badge className="bg-slate-400 text-white text-xs">第2名</Badge>;
    if (rank === 3) return <Badge className="bg-orange-400 text-white text-xs">第3名</Badge>;
    return <Badge variant="outline" className="text-xs">第{rank}名</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600 font-medium';
    if (score >= 80) return 'text-blue-600 font-medium';
    if (score >= 70) return 'text-amber-600';
    return 'text-red-600';
  };

  const handleExport = () => {
    toast.success('绩效统计报表已导出');
  };

  const handleViewDetail = (nurse: string) => {
    toast.info(`查看 ${nurse} 的绩效详情`);
  };

  const handleRecalculate = () => {
    toast.success('绩效数据已重新计算');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center">
            <BarChart3 className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800">护理绩效统计</h1>
            <p className="text-sm text-slate-500">工作量统计 · 绩效考核排名</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handleRecalculate}>
            <TrendingUp className="w-4 h-4 mr-1" /> 重新计算
          </Button>
          <Button variant="outline" size="sm" onClick={handleExport}>
            <Download className="w-4 h-4 mr-1" /> 导出报表
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalTasks}</div>
                <div className="text-xs text-slate-500 mt-1">总执行任务数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalDocs}</div>
                <div className="text-xs text-slate-500 mt-1">文书书写数</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <FileText className="w-5 h-5 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{avgScore}</div>
                <div className="text-xs text-slate-500 mt-1">平均绩效分</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center">
                <Award className="w-5 h-5 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-slate-800">{totalOvertime}h</div>
                <div className="text-xs text-slate-500 mt-1">累计加班</div>
              </div>
              <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-amber-600" />
              </div>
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
            <SelectTrigger className="w-32 h-9 text-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">本周</SelectItem>
              <SelectItem value="month">本月</SelectItem>
              <SelectItem value="quarter">本季度</SelectItem>
              <SelectItem value="year">本年度</SelectItem>
            </SelectContent>
          </Select>
          <Select value={deptFilter} onValueChange={setDeptFilter}>
            <SelectTrigger className="w-36 h-9 text-sm">
              <SelectValue placeholder="科室" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">全部科室</SelectItem>
              <SelectItem value="心内科">心内科</SelectItem>
              <SelectItem value="呼吸科">呼吸科</SelectItem>
              <SelectItem value="消化科">消化科</SelectItem>
            </SelectContent>
          </Select>
          <div className="ml-auto text-sm text-slate-500">
            统计时间：2024-01-01 ~ 2024-01-31
          </div>
        </CardContent>
      </Card>

      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200">
          <CardTitle className="text-base font-medium">
            护理人员绩效排名
            <Badge variant="secondary" className="ml-2 text-xs">共 {filtered.length} 人</Badge>
          </CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="w-16">排名</TableHead>
                <TableHead>护士</TableHead>
                <TableHead>科室</TableHead>
                <TableHead>执行任务</TableHead>
                <TableHead>管床患者</TableHead>
                <TableHead>文书数量</TableHead>
                <TableHead>加班时长</TableHead>
                <TableHead>绩效分</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((p) => (
                <TableRow key={p.id} className="hover:bg-slate-50">
                  <TableCell>{getRankBadge(p.rank)}</TableCell>
                  <TableCell className="text-sm font-medium text-slate-800">{p.nurse}</TableCell>
                  <TableCell className="text-sm text-slate-600">{p.dept}</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.tasks}项</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.patients}人</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.docs}份</TableCell>
                  <TableCell className="text-sm text-slate-700">{p.overtime}h</TableCell>
                  <TableCell className={getScoreColor(p.score)}>{p.score}分</TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="h-7 text-xs text-blue-600" onClick={() => handleViewDetail(p.nurse)}>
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
