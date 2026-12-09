import { useEffect, useMemo, useState } from 'react';
import {
  getStatisticsOverview,
  listFeeRecords,
  listInpatients,
} from '@client/src/api/his';
import type { HisFeeRecord, HisStatisticsOverview } from '@shared/api.interface';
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

export default function FinanceDashboardPage() {
  const [tab, setTab] = useState('income');
  const [overview, setOverview] = useState<HisStatisticsOverview | null>(null);
  const [fees, setFees] = useState<HisFeeRecord[]>([]);
  const [inpatientCount, setInpatientCount] = useState(0);

  useEffect(() => {
    getStatisticsOverview().then(setOverview).catch(() => setOverview(null));
    listFeeRecords().then((rows) => setFees(rows || [])).catch(() => setFees([]));
    listInpatients({ page: 1, pageSize: 1, status: 'admitted' })
      .then((res) => setInpatientCount(Number(res.total) || 0))
      .catch(() => setInpatientCount(0));
  }, []);

  const stats = useMemo(() => {
    const paid = fees.filter((f) => f.status === 'paid');
    const sumBy = (list: HisFeeRecord[]) => list.reduce((s, f) => s + Number(f.amount || 0), 0);
    const drugFees = paid.filter((f) => String(f.feeType || '').includes('药'));
    const examFees = paid.filter((f) => /检查|检验|化验/.test(String(f.feeType || '')));
    const total = sumBy(paid);
    const outpatientCount = overview?.todayOutpatientVisits ?? 0;
    return {
      totalIncome: Number(overview?.todayRevenue ?? 0),
      outpatientCount,
      inpatientCount,
      surgeryCount: 0,
      avgOutpatientCost: outpatientCount > 0 ? Math.round(Number(overview?.todayRevenue ?? 0) / outpatientCount) : 0,
      avgInpatientCost: 0,
      drugRatio: total > 0 ? Math.round((sumBy(drugFees) / total) * 100) : 0,
      examRatio: total > 0 ? Math.round((sumBy(examFees) / total) * 100) : 0,
    };
  }, [overview, fees, inpatientCount]);

  const dailyIncome = useMemo(() => {
    const days: { date: string; outpatient: number; inpatient: number; exam: number; drug: number }[] = [];
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = `${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      days.push({ date: key, outpatient: 0, inpatient: 0, exam: 0, drug: 0 });
    }
    fees.forEach((f) => {
      if (f.status !== 'paid') return;
      const at = f.paidAt ? new Date(f.paidAt) : null;
      if (!at || Number.isNaN(at.getTime())) return;
      const key = `${String(at.getMonth() + 1).padStart(2, '0')}-${String(at.getDate()).padStart(2, '0')}`;
      const day = days.find((x) => x.date === key);
      if (!day) return;
      const amount = Number(f.amount || 0);
      const ft = String(f.feeType || '');
      if (ft.includes('药')) day.drug += amount;
      else if (/检查|检验|化验/.test(ft)) day.exam += amount;
      else if (f.sourceType === 'inpatient') day.inpatient += amount;
      else day.outpatient += amount;
    });
    return days;
  }, [fees]);

  const deptRanking = useMemo(() => {
    const list = [...(overview?.deptRevenueRanking ?? [])].sort((a, b) => Number(b.revenue) - Number(a.revenue));
    return list.map((item, idx) => ({
      rank: idx + 1,
      name: item.deptName,
      income: Number(item.revenue || 0),
      patients: 0,
      avg: 0,
    }));
  }, [overview]);

  const todayTotal = stats.totalIncome;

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
            <div className="text-xs text-slate-400 mt-1">
              {stats.totalIncome > 0 ? '今日已结算收费合计' : '今日暂无收费记录'}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">门诊人次</div>
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{stats.outpatientCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              人均 ¥{stats.avgOutpatientCost}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">在院人数</div>
              <Stethoscope className="w-5 h-5 text-purple-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{stats.inpatientCount}</div>
            <div className="text-xs text-slate-400 mt-1">
              日均费用 ¥{stats.avgInpatientCost}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="text-sm text-slate-500">今日手术</div>
              <Activity className="w-5 h-5 text-red-500" />
            </div>
            <div className="text-2xl font-bold text-slate-800 mt-2">{stats.surgeryCount}台</div>
            <div className="text-xs text-slate-400 mt-1">
              完成率 0%
            </div>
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
                  const maxTotal = Math.max(...dailyIncome.map((d) => d.outpatient + d.inpatient + d.exam + d.drug), 1);
                  const height = maxTotal > 0 ? (total / maxTotal) * 100 : 0;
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
                    {deptRanking.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-slate-400 py-12 text-sm">
                          暂无科室收入数据
                        </TableCell>
                      </TableRow>
                    ) : (
                      deptRanking.map((dept) => {
                        const total = deptRanking.reduce((sum, d) => sum + d.income, 0);
                        const pct = total > 0 ? (dept.income / total * 100).toFixed(1) : '0.0';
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
                          <TableCell className="text-slate-600">{dept.patients > 0 ? `${dept.patients}人` : '—'}</TableCell>
                          <TableCell className="text-slate-600">{dept.avg > 0 ? `¥${dept.avg}` : '—'}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <div className="w-24 h-2 bg-slate-200 rounded-full overflow-hidden">
                                <div className="h-full bg-blue-500" style={{ width: `${pct}%` }}></div>
                              </div>
                              <span className="text-xs text-slate-500">{pct}%</span>
                            </div>
                          </TableCell>
                        </TableRow>
                      );})
                    )}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            <TabsContent value="structure">
              <div className="grid grid-cols-2 gap-6 items-center">
                <div className="flex justify-center">
                  <div className="relative w-48 h-48">
                    <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
                      <circle cx="50" cy="50" r="40" fill="none" stroke="#e2e8f0" strokeWidth="20" strokeDasharray="251.2 251.2" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <div className="text-sm text-slate-500">总收入</div>
                      <div className="text-xl font-bold text-slate-800">¥0</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-blue-500 rounded"></span>门诊收入</span>
                    <span className="font-medium">0%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-green-500 rounded"></span>住院收入</span>
                    <span className="font-medium">0%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-amber-500 rounded"></span>检查检验</span>
                    <span className="font-medium">0%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 bg-purple-500 rounded"></span>药品收入</span>
                    <span className="font-medium">0%</span>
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
                      <span className="font-medium">{stats.outpatientCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">人均费用</span>
                      <span className="font-medium">¥{stats.avgOutpatientCost}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">药占比</span>
                      <span className={stats.drugRatio > 30 ? 'text-amber-600 font-medium' : 'text-slate-700 font-medium'}>
                        {stats.drugRatio}%
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">检查占比</span>
                      <span className="font-medium">{stats.examRatio}%</span>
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
                      <span className="font-medium">{stats.inpatientCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">床位使用率</span>
                      <span className="font-medium">{overview?.bedOccupancyRate || '0%'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">平均住院日</span>
                      <span className="font-medium">0天</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">日均费用</span>
                      <span className="font-medium">¥{stats.avgInpatientCost}</span>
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
                      <span className="font-medium">{stats.surgeryCount}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">三日确诊率</span>
                      <span className="font-medium">0%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">治愈率</span>
                      <span className="font-medium">0%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500">满意度</span>
                      <span className="font-medium text-green-600">0%</span>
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
