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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@client/src/components/ui/dialog';
import { Label } from '@client/src/components/ui/label';

interface PerfItem {
  id: number;
  nurse: string;
  dept: string;
  tasks: number;
  patients: number;
  docs: number;
  overtime: number;
  score: number;
  rank: number;
}

const INITIAL_PERFORMANCE: PerfItem[] = [];

export default function NisPerformancePage() {
  const [period, setPeriod] = useState('month');
  const [deptFilter, setDeptFilter] = useState('all');
  const [data, setData] = useState<PerfItem[]>(INITIAL_PERFORMANCE);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailNurse, setDetailNurse] = useState<PerfItem | null>(null);

  const filtered = data.filter((p) => deptFilter === 'all' || p.dept === deptFilter);

  const totalTasks = filtered.reduce((sum, p) => sum + p.tasks, 0);
  const avgScore = filtered.length > 0
    ? Math.round(filtered.reduce((sum, p) => sum + p.score, 0) / filtered.length)
    : 0;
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
    const headers = ['排名', '护士', '科室', '执行任务', '管床患者', '文书数量', '加班时长(h)', '绩效分'];
    const rows = filtered.map((p) => [
      `第${p.rank}名`,
      p.nurse,
      p.dept,
      String(p.tasks),
      String(p.patients),
      String(p.docs),
      String(p.overtime),
      String(p.score),
    ]);
    const csvContent = [headers, ...rows].map((row) => row.join(',')).join('\n');
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `护理绩效统计_${new Date().toLocaleDateString('zh-CN')}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('绩效统计报表已导出');
  };

  const handleViewDetail = (nurse: PerfItem) => {
    setDetailNurse(nurse);
    setDetailOpen(true);
  };

  const handleRecalculate = () => {
    toast.success('绩效数据已重新计算');
  };

  const periodLabels: Record<string, string> = {
    week: '本周',
    month: '本月',
    quarter: '本季度',
    year: '本年度',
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
            统计周期：{periodLabels[period]}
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
              {filtered.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} className="text-center py-12 text-slate-400 text-sm">
                    <Award className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    暂无绩效数据
                  </TableCell>
                </TableRow>
              ) : (
                filtered.map((p) => (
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
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-blue-600"
                        onClick={() => handleViewDetail(p)}
                      >
                        查看详情
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      {/* 绩效详情弹窗 */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>绩效详情</DialogTitle>
          </DialogHeader>
          {detailNurse && (
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
                <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 text-lg">{detailNurse.nurse}</div>
                  <div className="text-sm text-slate-500">{detailNurse.dept} · {`第${detailNurse.rank}名`}</div>
                </div>
                <div className="ml-auto text-right">
                  <div className={`text-2xl font-bold ${getScoreColor(detailNurse.score)}`}>
                    {detailNurse.score}
                  </div>
                  <div className="text-xs text-slate-400">绩效分</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-slate-400">执行任务</Label>
                  <div className="text-slate-700 font-medium mt-0.5">{detailNurse.tasks} 项</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">管床患者</Label>
                  <div className="text-slate-700 font-medium mt-0.5">{detailNurse.patients} 人</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">文书数量</Label>
                  <div className="text-slate-700 font-medium mt-0.5">{detailNurse.docs} 份</div>
                </div>
                <div>
                  <Label className="text-xs text-slate-400">加班时长</Label>
                  <div className="text-slate-700 font-medium mt-0.5">{detailNurse.overtime} 小时</div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
