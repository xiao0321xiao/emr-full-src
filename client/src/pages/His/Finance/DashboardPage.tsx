import { useState } from 'react';
import { TrendingUp, DollarSign, Users, Stethoscope, BarChart3, PieChart, Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@client/src/components/ui/card';
import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from '@client/src/components/ui/tabs';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@client/src/components/ui/table';
import { Badge } from '@client/src/components/ui/badge';

const dailyIncome = [
  { date: '10-15', outpatient: 85000, inpatient: 120000, exam: 45000, drug: 65000 },
  { date: '10-16', outpatient: 92000, inpatient: 135000, exam: 48000, drug: 72000 },
  { date: '10-17', outpatient: 78000, inpatient: 110000, exam: 42000, drug: 58000 },
  { date: '10-18', outpatient: 88000, inpatient: 125000, exam: 50000, drug: 68000 },
  { date: '10-19', outpatient: 95000, inpatient: 140000, exam: 52000, drug: 75000 },
  { date: '10-20', outpatient: 102000, inpatient: 150000, exam: 55000, drug: 80000 },
  { date: '10-21', outpatient: 45000, inpatient: 78000, exam: 28000, drug: 35000 },
];

const deptRanking = [
  { rank: 1, name: '心内科', income: 285000, patients: 156, avg: 1827 },
  { rank: 2, name: '骨科', income: 268000, patients: 98, avg: 2735 },
  { rank: 3, name: '神经外科', income: 245000, patients: 65, avg: 3769 },
  { rank: 4, name: '消化内科', income: 198000, patients: 142, avg: 1394 },
  { rank: 5, name: '呼吸内科', income: 185000, patients: 138, avg: 1341 },
  { rank: 6, name: '普外科', income: 172000, patients: 105, avg: 1638 },
  { rank: 7, name: '妇产科', income: 156000, patients: 89, avg: 1753 },
  { rank: 8, name: '神经内科', income: 148000, patients: 76, avg: 1947 },
];

const todayStats = {
  totalIncome: 186000,
  outpatientCount: 358,
  inpatientCount: 245,
  surgeryCount: 18,
  avgOutpatientCost: 126,
  avgInpatientCost: 5800,
  drugRatio: 32.5,
  examRatio: 28.3,
};

export default function FinanceDashboardPage() {
  const [tab, setTab] = useState('income');

  const todayTotal = todayStats.totalIncome;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">收入统计</h1>
        <p className="text-sm text-slate-500 mt-1">医院运营数据分析与院长驾驶舱</p>
      </div>

      {/* 顶部统计卡片 */}
      <div className="grid grid-cols-4 gap-3">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">今日总收入</div>
              <DollarSign className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">¥{todayTotal.toLocaleString()}</div>
            <div className="text-xs text-green-600 mt-1 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              较昨日 +12.5%
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">门诊人次</div>
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{todayStats.outpatientCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              人均 ¥{todayStats.avgOutpatientCost}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">在院人数</div>
              <Stethoscope className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{todayStats.inpatientCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              日均费用 ¥{todayStats.avgInpatientCost}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">今日手术</div>
              <Activity className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{todayStats.surgeryCount}台</div>
            <div className="text-xs text-green-600 mt-1">完成率 100%</div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList className="mb-4">
              <TabsTrigger value="income">收入趋势</TabsTrigger>
              <TabsTrigger value="ranking">科室排行</TabsTrigger>
              <TabsTrigger value="structure">收入构成</TabsTrigger>
              <TabsTrigger value="dashboard">院长驾驶舱</TabsTrigger>
            </TabsList>

            <TabsContent value="income">
              <div className="h-64 flex items-end gap-2 px-4">
                {dailyIncome.map((day) => {
                  const total = day.outpatient + day.inpatient + day.exam + day.drug;
                  const maxTotal = Math.max(...dailyIncome.map((d) => d.outpatient + d.inpatient + d.exam + d.drug));
                  const height = (total / maxTotal) * 100;
                  return (
                    <div key={day.date} className="flex-1 flex flex-col items-center">
                      <div className="w-full flex flex-col gap-px" style={{ height: `${height}%` }}>
                        <div className="bg-blue-500 rounded-t flex-1" title={`门诊: ¥${day.outpatient.toLocaleString()}`}></div>
                        <div className="bg-green-500 flex-[1.5]" title={`住院: ¥${day.inpatient.toLocaleString()}`}></div>
                        <div className="bg-amber-500 flex-1" title={`检查: ¥${day.exam.toLocaleString()}`}></div>
                        <div className="bg-purple-500 rounded-b flex-1" title={`药品: ¥${day.drug.toLocaleString()}`}></div>
                      </div>
                      <div className="text-xs text-slate-500 mt-2">{day.date}</div>
                      <div className="text-xs font-medium text-slate-700">¥{(total / 10000).toFixed(1)}万</div>
                    </div>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-6 mt-4 text-sm">
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-blue-500 rounded"></span>门诊收入</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-green-500 rounded"></span>住院收入</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-amber-500 rounded"></span>检查收入</span>
                <span className="flex items-center gap-1.5"><span className="w-3 h-3 bg-purple-500 rounded"></span>药品收入</span>
              </div>
            </TabsContent>

            <TabsContent value="ranking">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-16">排名</TableHead>
                      <TableHead>科室</TableHead>
                      <TableHead>本月收入</TableHead>
                      <TableHead>就诊人次</TableHead>
                      <TableHead>人均费用</TableHead>
                      <TableHead>占比</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {deptRanking.map((dept) => {
                      const total = deptRanking.reduce((sum, d) => sum + d.income, 0);
                      const pct = (dept.income / total * 100).toFixed(1);
                      return (
                        <TableRow key={dept.name}>
                          <TableCell>
                            <span className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold text-white ${
                              dept.rank === 1 ? 'bg-amber-500' :
                              dept.rank === 2 ? 'bg-slate-400' :
                              dept.rank === 3 ? 'bg-orange-400' :
                              'bg-slate-200 text-slate-600'
                            }`}>
                              {dept.rank}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-slate-700">{dept.name}</TableCell>
                          <TableCell className="font-bold text-slate-800">¥{dept.income.toLocaleString()}</TableCell>
                          <TableCell className="text-slate-600">{dept.patients}人</TableCell>
                          <TableCell className="text-slate-600">¥{dept.avg}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${pct}%` }}></div>
                              </div>
                              <span className="text-xs text-slate-500">{pct}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="structure">
              <div className="grid grid-cols-2 gap-6 items-center">
                <div className="flex justify-center">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#3b82f6" strokeWidth="20" strokeDasharray={`${35 * 2.51} 251.2`} />
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#22c55e" strokeWidth="20" strokeDasharray={`${28 * 2.51} 251.2`} strokeDashoffset={`${-35 * 2.51}`} />
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#f59e0b" strokeWidth="20" strokeDasharray={`${20 * 2.51} 251.2`} strokeDashoffset={`${-(35 + 28) * 2.51}`} />
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#a855f7" strokeWidth="20" strokeDasharray={`${17 * 2.51} 251.2`} strokeDashoffset={`${-(35 + 28 + 20) * 2.51}`} />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="text-sm text-slate-500">总收入</div>
                      <div className="text-xl font-bold text-slate-800">¥18.6万</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded"></span>门诊收入</span>
                    <span className="font-medium">35%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-green-500 rounded"></span>住院收入</span>
                    <span className="font-medium">28%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded"></span>检查检验</span>
                    <span className="font-medium">20%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-purple-500 rounded"></span>药品收入</span>
                    <span className="font-medium">17%</span>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="dashboard">
              <div className="grid grid-cols-3 gap-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-blue-500" />
                      门诊指标
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">诊疗人次</span>
                      <span className="font-medium">{todayStats.outpatientCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">人均费用</span>
                      <span className="font-medium">¥{todayStats.avgOutpatientCost}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">药占比</span>
                      <span className={todayStats.drugRatio > 30 ? 'text-amber-600 font-medium' : 'text-slate-700 font-medium'}>
                        {todayStats.drugRatio}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">检查占比</span>
                      <span className="font-medium">{todayStats.examRatio}%</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <PieChart className="w-4 h-4 text-green-500" />
                      住院指标
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">在院人数</span>
                      <span className="font-medium">{todayStats.inpatientCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">床位使用率</span>
                      <span className="font-medium">92.5%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">平均住院日</span>
                      <span className="font-medium">7.2天</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">日均费用</span>
                      <span className="font-medium">¥{todayStats.avgInpatientCost}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium flex items-center gap-2">
                      <Activity className="w-4 h-4 text-red-500" />
                      质量指标
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-0 space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">手术例数</span>
                      <span className="font-medium">{todayStats.surgeryCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">三日确诊率</span>
                      <span className="font-medium">96.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">治愈率</span>
                      <span className="font-medium">89.3%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">满意度</span>
                      <span className="font-medium text-green-600">98.5%</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
