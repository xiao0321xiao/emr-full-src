import { useState } from 'react';
import {
  FileText,
  TrendingUp,
  AlertTriangle,
  Activity,
  Heart,
  Brain,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import { Button } from '@client/src/components/ui/button';
import { Badge } from '@client/src/components/ui/badge';
import { Input } from '@client/src/components/ui/input';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';

interface ScoreItem {
  id: string;
  patientName: string;
  bedNo: string;
  scoreName: string;
  score: number;
  maxScore: number;
  level: 'mild' | 'moderate' | 'severe' | 'critical';
  assessTime: string;
  assessor: string;
  trend: number;
}

const SCORE_RECORDS: ScoreItem[] = [
  { id: 'SC001', patientName: '张明', bedNo: 'ICU-01', scoreName: 'APACHE II', score: 18, maxScore: 71, level: 'moderate', assessTime: '2024-01-15 08:00', assessor: '李医生', trend: -2 },
  { id: 'SC002', patientName: '李华', bedNo: 'ICU-02', scoreName: 'SOFA', score: 8, maxScore: 24, level: 'severe', assessTime: '2024-01-15 08:00', assessor: '王医生', trend: 1 },
  { id: 'SC003', patientName: '王芳', bedNo: 'ICU-03', scoreName: 'GCS', score: 12, maxScore: 15, level: 'moderate', assessTime: '2024-01-15 08:00', assessor: '赵护士', trend: 2 },
  { id: 'SC004', patientName: '赵强', bedNo: 'ICU-04', scoreName: 'APACHE II', score: 28, maxScore: 71, level: 'severe', assessTime: '2024-01-15 08:00', assessor: '李医生', trend: 0 },
  { id: 'SC005', patientName: '陈静', bedNo: 'ICU-05', scoreName: 'SOFA', score: 12, maxScore: 24, level: 'critical', assessTime: '2024-01-15 08:00', assessor: '王医生', trend: 2 },
  { id: 'SC006', patientName: '刘洋', bedNo: 'ICU-06', scoreName: 'GCS', score: 6, maxScore: 15, level: 'critical', assessTime: '2024-01-15 08:00', assessor: '孙护士', trend: -1 },
  { id: 'SC007', patientName: '杨梅', bedNo: 'ICU-07', scoreName: 'APACHE II', score: 12, maxScore: 71, level: 'mild', assessTime: '2024-01-15 08:00', assessor: '李医生', trend: -3 },
  { id: 'SC008', patientName: '林峰', bedNo: 'ICU-08', scoreName: 'SOFA', score: 5, maxScore: 24, level: 'moderate', assessTime: '2024-01-15 08:00', assessor: '周医生', trend: -1 },
];

const SCORE_TYPES = [
  { name: 'APACHE II', count: 15, desc: '急性生理学与慢性健康状况评分' },
  { name: 'SOFA', count: 18, desc: '序贯器官衰竭评分' },
  { name: 'GCS', count: 20, desc: '格拉斯哥昏迷评分' },
  { name: 'CPOT', count: 8, desc: '重症监护疼痛观察工具' },
  { name: 'RASS', count: 16, desc: 'Richmond躁动镇静评分' },
  { name: 'CAM-ICU', count: 6, desc: 'ICU谵妄评估量表' },
];

const levelConfig = {
  mild: { label: '轻度', className: 'bg-emerald-100 text-emerald-700' },
  moderate: { label: '中度', className: 'bg-amber-100 text-amber-700' },
  severe: { label: '重度', className: 'bg-orange-100 text-orange-700' },
  critical: { label: '危重', className: 'bg-red-100 text-red-700' },
};

export default function IcuScoresPage() {
  const [searchKeyword, setSearchKeyword] = useState('');

  const filtered = SCORE_RECORDS.filter((r) =>
    !searchKeyword || r.patientName.includes(searchKeyword) || r.scoreName.includes(searchKeyword)
  );

  const criticalCount = SCORE_RECORDS.filter((r) => r.level === 'critical').length;
  const severeCount = SCORE_RECORDS.filter((r) => r.level === 'severe').length;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-purple-600 flex items-center justify-center">
          <Brain className="w-5 h-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-slate-800">重症评分系统</h1>
          <p className="text-sm text-slate-500">APACHE II · SOFA · GCS · 多维度评估</p>
        </div>
        <div className="ml-auto flex items-center gap-2">
          <Button size="sm">新增评分</Button>
        </div>
      </div>

      {/* 顶部指标 */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Heart className="w-4 h-4 text-purple-500" />
              今日评估人次
            </div>
            <div className="text-2xl font-bold text-purple-600 mt-1">62</div>
            <div className="text-xs text-emerald-500 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" /> 较昨日 +8
            </div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              危重患者
            </div>
            <div className="text-2xl font-bold text-red-600 mt-1">{criticalCount}</div>
            <div className="text-xs text-slate-400 mt-1">需密切关注</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Activity className="w-4 h-4 text-orange-500" />
              重度患者
            </div>
            <div className="text-2xl font-bold text-orange-600 mt-1">{severeCount}</div>
            <div className="text-xs text-slate-400 mt-1">积极治疗中</div>
          </CardContent>
        </Card>
        <Card className="overflow-hidden">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <FileText className="w-4 h-4 text-emerald-500" />
              评分类型
            </div>
            <div className="text-2xl font-bold text-emerald-600 mt-1">6 种</div>
            <div className="text-xs text-slate-400 mt-1">覆盖主要评估</div>
          </CardContent>
        </Card>
      </div>

      {/* 评分类型概览 */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {SCORE_TYPES.map((type) => (
          <Card key={type.name} className="overflow-hidden hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-slate-800">{type.name}</div>
                <Badge variant="secondary" className="text-xs">{type.count} 例</Badge>
              </div>
              <div className="text-xs text-slate-500 mt-1">{type.desc}</div>
              <Button variant="ghost" size="sm" className="h-6 text-xs text-blue-600 p-0 mt-2">
                查看详情 →
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 评分记录列表 */}
      <Card className="overflow-hidden">
        <CardHeader className="py-3 px-4 border-b border-slate-200 flex flex-row items-center justify-between">
          <CardTitle className="text-base font-medium flex items-center gap-2">
            <FileText className="w-4 h-4 text-purple-600" />
            评分记录
          </CardTitle>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2" />
              <Input
                className="h-8 w-48 text-sm pl-7"
                placeholder="搜索患者/评分类型"
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
              />
            </div>
          </div>
        </CardHeader>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead>编号</TableHead>
                <TableHead>患者姓名</TableHead>
                <TableHead>床号</TableHead>
                <TableHead>评分类型</TableHead>
                <TableHead className="text-right">评分结果</TableHead>
                <TableHead>严重程度</TableHead>
                <TableHead>趋势</TableHead>
                <TableHead>评估时间</TableHead>
                <TableHead>评估人</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((record) => (
                <TableRow key={record.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{record.id}</TableCell>
                  <TableCell className="font-medium text-slate-800">{record.patientName}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.bedNo}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.scoreName}</TableCell>
                  <TableCell className="text-right font-mono text-sm">
                    <span className="font-semibold text-slate-800">{record.score}</span>
                    <span className="text-slate-400">/{record.maxScore}</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={`text-xs ${levelConfig[record.level].className}`}>
                      {levelConfig[record.level].label}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {record.trend > 0 ? (
                      <span className="text-red-500 text-sm flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3" />+{record.trend}
                      </span>
                    ) : record.trend < 0 ? (
                      <span className="text-emerald-500 text-sm flex items-center gap-0.5">
                        <TrendingUp className="w-3 h-3 rotate-180" />{record.trend}
                      </span>
                    ) : (
                      <span className="text-slate-400 text-sm">— 持平</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{record.assessTime}</TableCell>
                  <TableCell className="text-sm text-slate-600">{record.assessor}</TableCell>
                  <TableCell className="text-right">
                    <button className="text-sm text-blue-600 hover:text-blue-700 mr-2">详情</button>
                    <button className="text-sm text-slate-500 hover:text-slate-700">趋势图</button>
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
